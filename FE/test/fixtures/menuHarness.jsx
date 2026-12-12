import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import MenuPage from '../../src/pages/user/MenuPage.jsx';
import '../../src/styles/variables.css';
import '../../src/styles/global.css';
import '../../src/styles/common.css';

const products = [
  {
    id: 'abcdefabcdefabcdefabcdef', name: 'Trà đào', description: 'Trà đào lạnh',
    category: 'DRINK', price: 30000, imageUrl: 'https://broken.example.test/tea.png',
    isAvailable: true, isActive: true,
  },
  {
    id: '1234567890abcdef12345678', name: 'Bánh mì', description: 'Bánh mì thịt',
    category: 'FOOD', price: 25000, imageUrl: '', isAvailable: false, isActive: true,
  },
  {
    id: '999999999999999999999999', name: 'Món đã xóa', description: '',
    category: 'FOOD', price: 10000, imageUrl: '', isAvailable: true, isActive: false,
  },
];

function Harness() {
  const [role, setRole] = useState('PUBLIC');
  const [category, setCategory] = useState('ALL');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [items, setItems] = useState(products);

  useEffect(() => {
    async function run() {
      const waitFor = async (predicate) => {
        for (let count = 0; count < 60; count += 1) {
          if (predicate()) return true;
          await new Promise((resolve) => setTimeout(resolve, 20));
        }
        return false;
      };
      const select = document.querySelector('#menu-page-category');
      const setCategoryValue = (value) => {
        Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(select, value);
        select.dispatchEvent(new Event('change', { bubbles: true }));
      };
      const activeCards = () => [...document.querySelectorAll('.product-card')];

      const publicCards = activeCards();
      const inactiveHidden = publicCards.length === 2 && !document.querySelector('#root').textContent.includes('Món đã xóa');
      const guestAction = publicCards[0].querySelector('button')?.textContent.includes('Đăng nhập') === true;
      const layoutColumns = getComputedStyle(document.querySelector('.menu-page__grid')).gridTemplateColumns.split(' ').length;
      const layoutOverflow = document.documentElement.scrollWidth > window.innerWidth;
      const image = publicCards[0].querySelector('img');
      image.dispatchEvent(new Event('error'));
      const imageFallback = await waitFor(() => Boolean(document.querySelector('.product-card__image-fallback')));
      const fallbackAspect = getComputedStyle(publicCards[0].querySelector('.product-card__image-frame')).aspectRatio;
      publicCards[0].querySelector('button')?.click();
      const loginCallback = window.menuLoginCalled === true;

      setCategoryValue('FOOD');
      const filtered = await waitFor(() => activeCards().length === 1 && activeCards()[0].textContent.includes('Bánh mì'));
      const unavailableStatus = activeCards()[0].textContent.includes('Tạm ngừng bán');
      const unavailableHasNoLoginAction = activeCards()[0].querySelector('button, a') === null;

      setRole('USER');
      setCategoryValue('ALL');
      const userCardsReady = await waitFor(() => activeCards().length === 2
        && activeCards()[0].querySelector('button')?.textContent.includes('Thêm vào giỏ'));
      const unavailableAddDisabled = activeCards()[1].querySelector('button').disabled;
      const quantityShown = activeCards()[0].textContent.includes('Trong giỏ: 2');
      activeCards()[0].querySelector('button').click();
      const addCallback = window.menuAdded === 'abcdefabcdefabcdefabcdef';

      setRole('ADMIN');
      const adminCardsReady = await waitFor(() => activeCards().length === 2
        && activeCards()[0].querySelector('button')?.textContent.includes('Quản lý món'));
      activeCards()[0].querySelector('button').click();
      const manageCallback = window.menuManaged === 'abcdefabcdefabcdefabcdef';

      setLoading(true);
      const loadingShown = await waitFor(() => document.querySelector('[role="status"]')?.textContent.includes('Đang tải'));
      const loadingHidesProducts = document.querySelector('.menu-page__grid') === null;
      setLoading(false);
      setError('Không tải được thực đơn.');
      const errorShown = await waitFor(() => document.querySelector('[role="alert"]')?.textContent.includes('Không tải'));
      const retryButton = document.querySelector('.ui-error-message__retry');
      retryButton?.click();
      const retryCallback = await waitFor(() => error === '' && window.menuRetried === true);
      setItems([]);
      const emptyShown = await waitFor(() => document.querySelector('.ui-empty-state')?.textContent.includes('chưa có món'));

      const result = {
        publicCards: publicCards.length,
        inactiveHidden,
        guestAction,
        loginCallback,
        imageFallback,
        fallbackAspect,
        filtered,
        unavailableStatus,
        unavailableHasNoLoginAction,
        userCardsReady,
        unavailableAddDisabled,
        quantityShown,
        addCallback,
        adminCardsReady,
        manageCallback,
        loadingShown,
        loadingHidesProducts,
        errorShown,
        retryCallback,
        emptyShown,
        width: window.innerWidth,
        columns: layoutColumns,
        overflow: layoutOverflow,
      };
      document.body.dataset.testResult = btoa(unescape(encodeURIComponent(JSON.stringify(result))));
      document.body.dataset.result = 'pass';
    }
    run().catch((testError) => {
      document.body.dataset.testError = String(testError.message);
      document.body.dataset.result = 'fail';
    });
  }, []);

  return (
    <>
      <MenuPage
        products={items}
        role={role}
        quantities={{ 'abcdefabcdefabcdefabcdef': 2 }}
        loading={loading}
        error={error}
        onRetry={() => { setError(''); window.menuRetried = true; }}
        onAdd={(product) => { window.menuAdded = product.id; }}
        onLogin={() => { window.menuLoginCalled = true; }}
        onManage={(product) => { window.menuManaged = product.id; }}
      />
      <button type="button" onClick={() => setRole('USER')}>Set user role</button>
      <button type="button" onClick={() => setRole('ADMIN')}>Set admin role</button>
      <button type="button" onClick={() => setLoading(true)}>Set loading</button>
      <button type="button" onClick={() => setLoading(false)}>Clear loading</button>
      <button type="button" onClick={() => setItems([])}>Clear products</button>
    </>
  );
}

createRoot(document.getElementById('root')).render(<Harness />);
