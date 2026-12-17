import React from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import CartProvider, { useCart } from '../../src/contexts/CartContext.jsx';
import TableBanner from '../../src/components/orders/TableBanner.jsx';
import '../../src/styles/variables.css';
import '../../src/styles/global.css';
import '../../src/styles/common.css';

window.confirm = () => true;
const product = { id: 'aaaaaaaaaaaaaaaaaaaaaaaa', name: 'Test drink', price: 10000, isActive: true, isAvailable: true };
const first = { token: 'a'.repeat(64), visitKey: 'first', name: 'Bàn 01', code: 'B01' };
const second = { token: 'b'.repeat(64), visitKey: 'second', name: 'Bàn 02', code: 'B02' };
let step = 0;
function Harness() {
  const cart = useCart();
  React.useEffect(() => {
    try {
      if (step === 0) { step++; cart.selectTable(first); return; }
      if (step === 1) { if (!cart.identity.includes(first.token)) throw Error('wrong first identity'); step++; cart.addItem(product); return; }
      if (step === 2) { if (cart.items.length !== 1) throw Error('missing first cart'); step++; cart.selectTable(second); return; }
      if (step === 3) { if (cart.items.length !== 0) throw Error('table cart mixed'); step++; cart.selectTable(first); return; }
      if (step === 4) { if (cart.items.length !== 1 || cart.baseIdentity !== 'guest') throw Error('restore failed'); document.body.dataset.result = 'pass'; }
    } catch (error) { document.body.dataset.result = 'fail'; document.body.dataset.testError = error.message; }
  });
  return <main className="app-container"><h1>Gọi món tại bàn</h1><TableBanner /><p>Giỏ: {cart.itemCount} món</p></main>;
}
createRoot(document.getElementById('root')).render(<MemoryRouter><CartProvider><Harness /></CartProvider></MemoryRouter>);
