import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import ProductForm from '../../src/components/products/ProductForm.jsx';
import '../../src/styles/variables.css';
import '../../src/styles/global.css';
import '../../src/styles/common.css';

function Harness() {
  const [initialValues, setInitialValues] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  useEffect(() => {
    async function run() {
      const form = document.querySelector('form');
      const setValue = (name, value) => {
        const element = form.elements.namedItem(name);
        const prototype = element instanceof HTMLSelectElement ? HTMLSelectElement.prototype
          : element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(prototype, 'value').set.call(element, value);
        element.dispatchEvent(new Event('input', { bubbles: true }));
        element.dispatchEvent(new Event('change', { bubbles: true }));
      };
      const waitFor = async (predicate) => {
        for (let count = 0; count < 50; count += 1) {
          if (predicate()) return true;
          await new Promise((resolve) => setTimeout(resolve, 20));
        }
        return false;
      };

      form.requestSubmit();
      const invalidFieldsShown = await waitFor(() => form.querySelector('[aria-invalid="true"]'));
      const requiredErrors = form.querySelectorAll('[aria-invalid="true"]').length === 3;

      setValue('name', ' Trà đào ');
      setValue('category', 'DRINK');
      setValue('price', '3e4');
      setValue('imageUrl', 'http://example.test/tea.png');
      form.requestSubmit();
      const strictValuesRejected = await waitFor(() => form.elements.namedItem('price').getAttribute('aria-invalid') === 'true'
        && form.elements.namedItem('imageUrl').getAttribute('aria-invalid') === 'true')
        && !window.productFormSubmitted;

      setValue('price', '30000');
      setValue('description', ' Mô tả ');
      setValue('imageUrl', 'https://example.test/tea.png');
      form.requestSubmit();
      await waitFor(() => form.querySelector('[role="alert"]'));

      const normalized = window.productFormSubmitted;
      const draftKept = form.elements.namedItem('name').value === ' Trà đào '
        && form.elements.namedItem('price').value === '30000';
      const genericErrorOnly = form.querySelector('[role="alert"]')?.textContent === 'Không lưu được món. Vui lòng thử lại.'
        && !form.textContent.includes('server secret');

      setInitialValues({
        id: 'abcdefabcdefabcdefabcdef', name: 'Cà phê', description: '', category: 'DRINK',
        price: 25000, imageUrl: '', isAvailable: false,
      });
      await new Promise((resolve) => setTimeout(resolve, 50));
      const editPrefilled = form.elements.namedItem('name').value === 'Cà phê'
        && form.elements.namedItem('price').value === '25000'
        && form.querySelector('[type="submit"]').textContent.includes('Lưu thay đổi');
      setSubmitting(true);
      await waitFor(() => form.getAttribute('aria-busy') === 'true');
      const submittingDisabled = form.querySelectorAll('button:disabled').length === 2
        && form.querySelector('[type="submit"]').textContent.includes('Đang lưu');
      const labelsAssociated = [...form.querySelectorAll('label[for]')]
        .every((label) => Array.from(document.getElementById(label.htmlFor)?.labels ?? []).includes(label));

      const result = {
        invalidFieldsShown,
        requiredErrors,
        strictValuesRejected,
        normalized: normalized && JSON.parse(normalized),
        draftKept,
        genericErrorOnly,
        editPrefilled,
        submittingDisabled,
        labelsAssociated,
        viewportWidth: window.innerWidth,
        columns: getComputedStyle(form).gridTemplateColumns.split(' ').length,
        bodyOverflow: document.documentElement.scrollWidth > window.innerWidth,
      };
      document.body.dataset.testResult = btoa(unescape(encodeURIComponent(JSON.stringify(result))));
      document.body.dataset.result = 'pass';
    }
    run().catch((error) => {
      window.productFormError = error.message;
      document.body.dataset.testError = String(error.message);
      document.body.dataset.result = 'fail';
    });
  }, []);

  return (
    <div className="app-container">
      <ProductForm
        initialValues={initialValues}
        submitting={submitting}
        onSubmit={async (values) => {
          window.productFormSubmitted = JSON.stringify(values);
          throw new Error('server secret');
        }}
        onCancel={() => setCancelled(true)}
      />
      <output hidden>{String(cancelled || submitting)}</output>
      <button type="button" onClick={() => setSubmitting(true)}>Test submitting</button>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<Harness />);
