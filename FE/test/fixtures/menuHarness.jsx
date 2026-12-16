import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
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

window.menuProducts = products;

function Harness() {
  const [role, setRole] = useState('PUBLIC');

  useEffect(() => {
    async function run() {
      const waitFor = async (predicate) => {
        for (let count = 0; count < 60; count += 1) {
          if (predicate()) return true;
          await new Promise((resolve) => setTimeout(resolve, 20));
        }
        return false;
      };
      if (!await waitFor(() => document.querySelectorAll('.product-card').length === 2)) throw new Error('Initial products missing: ' + document.getElementById('root').textContent + ' requests=' + JSON.stringify(window.menuRequests));
      const select = document.querySelector('select[id$="-category"]');
      const setCategoryValue = (value) => {
        Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(select, value);
        select.dispatchEvent(new Event('change', { bubbles: true }));
      };
      const activeCards = () => [...document.querySelectorAll('.product-card')];

      const publicCards = activeCards();
      const inactiveHidden = publicCards.length === 2 && !document.querySelector('#root').textContent.includes('Món đã xóa');
      const guestAction = publicCards[0].querySelector('button')?.textContent.includes('Thêm vào giỏ') === true;
      const layoutColumns = getComputedStyle(document.querySelector('.menu-page__grid')).gridTemplateColumns.split(' ').length;
      const layoutOverflow = document.documentElement.scrollWidth > window.innerWidth;
      const image = publicCards[0].querySelector('img');
      image.dispatchEvent(new Event('error'));
      const imageFallback = await waitFor(() => document.querySelector('.product-card img')?.getAttribute('src') === '/images/products/fallback.svg');
      const fallbackAspect = getComputedStyle(publicCards[0].querySelector('.product-card__image-frame')).aspectRatio;
      publicCards[0].querySelector('button')?.click();
      const guestAddCallback = window.menuAdded === 'abcdefabcdefabcdefabcdef';

      setCategoryValue('FOOD');
      const filtered = await waitFor(() => activeCards().length === 1 && activeCards()[0].textContent.includes('Bánh mì'));
      const unavailableStatus = activeCards()[0].textContent.includes('Tạm ngừng bán');
      const unavailableHasNoLoginAction = activeCards()[0].querySelector('button')?.disabled === true && activeCards()[0].querySelector('a[href="/login"]') === null;

      setRole('USER');
      setCategoryValue('');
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

      window.menuDelay = 250;
      setCategoryValue('DRINK');
      const loadingShown = await waitFor(() => document.querySelector('[role="status"]')?.textContent.includes('Đang tải'));
      const loadingHidesProducts = document.querySelector('.menu-page__grid') === null;
      await waitFor(() => !document.querySelector('[role="status"]'));
      window.menuFailure = true;
      setCategoryValue('FOOD');
      const errorShown = await waitFor(() => document.querySelector('[role="alert"]')?.textContent.includes('Không thể tải'));
      const retryButton = document.querySelector('.ui-error-message__retry');
      window.menuFailure = false;
      const requestCount = window.menuRequests.length;
      retryButton?.click();
      const retryCallback = await waitFor(() => window.menuRequests.length > requestCount && activeCards().length === 1);
      window.menuProducts = [];
      setCategoryValue('');
      const emptyShown = await waitFor(() => document.querySelector('.ui-empty-state')?.textContent.includes('Không có món'));

      const result = {
        publicCards: publicCards.length,
        inactiveHidden,
        guestAction,
        guestAddCallback,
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
      document.body.dataset.testError = String(testError.stack);
      document.body.dataset.result = 'fail';
    });
  }, []);

  return (
    <>
      <MenuPage
        role={role}
        quantities={{ 'abcdefabcdefabcdefabcdef': 2 }}
        onAdd={(product) => { window.menuAdded = product.id; }}
        onLogin={() => { window.menuLoginCalled = true; }}
        onManage={(product) => { window.menuManaged = product.id; }}
      />
      <button type="button" onClick={() => setRole('USER')}>Set user role</button>
      <button type="button" onClick={() => setRole('ADMIN')}>Set admin role</button>
    </>
  );
}

createRoot(document.getElementById('root')).render(<MemoryRouter><Harness /></MemoryRouter>);
