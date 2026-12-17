import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// Check executable integration, while retaining the optional implementation for restoration.
function activeSource(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

test('Statistics and reorder integrations are restored at Vu request', async () => {
  const read = async (path) => activeSource(await readFile(new URL(path, import.meta.url), 'utf8'));
  const routes = await read('../src/routes/AppRoutes.jsx');
  assert.match(routes, /import OrderStatisticsPage/);
  assert.match(routes, /path="\/orders\/statistics" element={<OrderStatisticsPage \/>}/);
  assert.match(await read('../src/components/common/Navbar.jsx'), /Thống kê mua hàng/);
  for (const path of ['../src/pages/user/MyOrdersPage.jsx', '../src/pages/OrderDetailPage.jsx']) {
    const source = await read(path);
    assert.match(source, /import ReorderPreview/);
    assert.match(source, /<ReorderPreview/);
    assert.match(source, /Mua lại/);
  }
  assert.match(await read('../../BE/src/routes/orderRoutes.js'), /controller\.getMyOrderStatistics/);
});
