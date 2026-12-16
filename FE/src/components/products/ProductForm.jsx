import { useEffect, useRef, useState } from 'react';
import './ProductForm.css';
import ProductImage from './ProductImage.jsx';
import './ProductListToolbar.css';

const emptyValues = {
  name: '',
  description: '',
  category: '',
  price: '',
  imageUrl: '',
  isAvailable: true,
};

function getFormValues(initialValues) {
  return {
    name: initialValues?.name ?? '',
    description: initialValues?.description ?? '',
    category: initialValues?.category ?? '',
    price: initialValues?.price === undefined ? '' : String(initialValues.price),
    imageUrl: initialValues?.imageUrl ?? '',
    isAvailable: initialValues?.isAvailable ?? true,
  };
}

export function validateProductForm(values) {
  const errors = {};
  const name = values.name.trim();
  const description = values.description.trim();
  const imageUrl = values.imageUrl.trim();
  const priceText = values.price.trim();

  if (name.length < 2 || name.length > 100) errors.name = 'Tên món phải từ 2 đến 100 ký tự.';
  if (description.length > 500) errors.description = 'Mô tả không được vượt quá 500 ký tự.';
  if (!['FOOD', 'DRINK'].includes(values.category)) errors.category = 'Vui lòng chọn nhóm món.';
  if (!/^\d+$/.test(priceText) || !Number.isSafeInteger(Number(priceText))
    || Number(priceText) < 1 || Number(priceText) > 10000000) {
    errors.price = 'Giá phải là số nguyên từ 1 đến 10.000.000 ₫.';
  }
  if (imageUrl && !/^\/images\/products\/[a-z0-9]+(?:-[a-z0-9]+)*\.(?:svg|jpg|jpeg|png|webp)$/.test(imageUrl)) {
    try {
      const url = new URL(imageUrl);
      if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) {
        errors.imageUrl = 'Ảnh phải là HTTPS hoặc /images/products/ten-anh.jpg (hoặc svg/png/webp).';
      }
    } catch {
      errors.imageUrl = 'Ảnh phải là HTTPS hoặc /images/products/ten-anh.jpg (hoặc svg/png/webp).';
    }
  }
  if (typeof values.isAvailable !== 'boolean') errors.isAvailable = 'Tình trạng bán không hợp lệ.';

  return {
    errors,
    values: {
      name,
      description,
      category: values.category,
      price: Number(priceText),
      imageUrl,
      isAvailable: values.isAvailable,
    },
  };
}

export default function ProductForm({
  initialValues = emptyValues,
  submitting = false,
  error = '',
  onSubmit,
  onCancel,
}) {
  const initialKey = JSON.stringify(initialValues ?? emptyValues);
  const initialKeyRef = useRef(initialKey);
  const [values, setValues] = useState(() => getFormValues(initialValues));
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const isEditing = Boolean(initialValues?.id);

  useEffect(() => {
    if (initialKeyRef.current !== initialKey) {
      initialKeyRef.current = initialKey;
      setValues(getFormValues(initialValues));
      setFieldErrors({});
      setSubmitError('');
    }
  }, [initialKey, initialValues]);

  function updateField(event) {
    const { name, type, checked, value } = event.target;
    setValues((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
    setFieldErrors((current) => ({ ...current, [name]: '' }));
    setSubmitError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    const result = validateProductForm(values);
    setFieldErrors(result.errors);
    setSubmitError('');
    if (Object.keys(result.errors).length) return;

    try {
      await onSubmit?.(result.values);
    } catch {
      // Keep the draft in the form; the page can provide a more specific error prop.
      setSubmitError('Không lưu được món. Vui lòng thử lại.');
    }
  }

  function fieldProps(name) {
    const errorId = `product-form-${name}-error`;
    return {
      id: `product-form-${name}`,
      name,
      onChange: updateField,
      'aria-invalid': Boolean(fieldErrors[name]),
      'aria-describedby': fieldErrors[name] ? errorId : undefined,
    };
  }

  function renderFieldError(name) {
    return fieldErrors[name]
      ? <small className="product-form__field-error" id={`product-form-${name}-error`}>{fieldErrors[name]}</small>
      : null;
  }

  return (
    <form className="product-form" onSubmit={handleSubmit} noValidate aria-busy={submitting}>
      <div className="ui-field">
        <label htmlFor="product-form-name">Tên món</label>
        <input className="ui-input" type="text" autoComplete="off" maxLength={100} required
          {...fieldProps('name')} value={values.name} onChange={updateField} />
        {renderFieldError('name')}
      </div>

      <div className="ui-field">
        <label htmlFor="product-form-category">Nhóm món</label>
        <select className="ui-select" required {...fieldProps('category')} value={values.category} onChange={updateField}>
          <option value="">Chọn nhóm món</option>
          <option value="FOOD">Đồ ăn</option>
          <option value="DRINK">Đồ uống</option>
        </select>
        {renderFieldError('category')}
      </div>

      <div className="ui-field">
        <label htmlFor="product-form-price">Giá (₫)</label>
        <input className="ui-input" type="text" inputMode="numeric" autoComplete="off" required
          {...fieldProps('price')} value={values.price} onChange={updateField} />
        {renderFieldError('price')}
      </div>

      <div className="ui-field">
        <label htmlFor="product-form-imageUrl">Ảnh HTTPS hoặc /images/products/ten-anh.jpg (hoặc svg/png/webp) (không bắt buộc)</label>
        <input className="ui-input" type="text" autoComplete="url" maxLength={2048}
          {...fieldProps('imageUrl')} value={values.imageUrl} onChange={updateField} />
        {renderFieldError('imageUrl')}
        <ProductImage src={values.imageUrl.trim()} alt="Xem trước ảnh món" className="product-image--preview" />
      </div>

      <div className="ui-field product-form__description">
        <label htmlFor="product-form-description">Mô tả (không bắt buộc)</label>
        <textarea className="ui-input ui-input--textarea" maxLength={500}
          {...fieldProps('description')} value={values.description} onChange={updateField} />
        {renderFieldError('description')}
      </div>

      <label className="product-form__availability" htmlFor="product-form-isAvailable">
        <input className="ui-input" type="checkbox" {...fieldProps('isAvailable')}
          checked={values.isAvailable} onChange={updateField} />
        Còn bán
      </label>
      {renderFieldError('isAvailable')}

      {(error || submitError) && <p className="ui-message ui-message--error product-form__error" role="alert">{error || submitError}</p>}

      <div className="product-form__actions">
        <button className="ui-button ui-button--primary" type="submit" disabled={submitting}>
          {submitting ? 'Đang lưu…' : isEditing ? 'Lưu thay đổi' : 'Thêm món'}
        </button>
        {onCancel && <button className="ui-button ui-button--secondary" type="button" disabled={submitting} onClick={onCancel}>
          Hủy
        </button>}
      </div>
    </form>
  );
}
