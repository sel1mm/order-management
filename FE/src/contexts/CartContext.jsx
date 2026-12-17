import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { cartKey, readCart, writeCart } from './cartStorage.js';
import { readAttempt } from './checkoutAttemptStorage.js';
import { useAuth } from './AuthContext.jsx';
import { cartReducer, getCartIdentity, getCartTotals } from './cartState.js';

const CartContext = createContext(null);

function SessionCartProvider({ identity, baseIdentity, tableContext, selectTable, children }) {
  const [restored] = useState(() => readCart(identity));
  const [items, setItems] = useState(restored.items);
  const [storageWarning, setStorageWarning] = useState(restored.warning);
  const itemsRef = useRef(items);

  useEffect(() => {
    if (!identity) return undefined;
    const sync = (event) => {
      if (event.key !== cartKey(identity)) return;
      const next = readCart(identity);
      itemsRef.current = next.items; setItems(next.items); setStorageWarning(next.warning);
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [identity]);

  function updateCart(action) {
    if (!identity) {
      throw new Error('Vui lòng đăng nhập tài khoản khách hàng để sử dụng giỏ.');
    }
    // Validate synchronously so the calling page can display an action error.
    // The ref also preserves consecutive actions before React renders again.
    // A completed POST may race a storage event from another tab. Read the latest
    // persisted cart before subtracting only the purchased quantities.
    const latest = action.type === 'complete' ? readCart(identity) : null;
    const base = latest && !latest.warning && !storageWarning ? latest.items : itemsRef.current;
    const nextItems = cartReducer(base, action);
    itemsRef.current = nextItems;
    setItems(nextItems);
    setStorageWarning(writeCart(identity, nextItems));
  }

  const value = {
    items, storageWarning, identity, baseIdentity, tableContext,
    selectTable: (next) => {
      if (next?.token === tableContext?.token && next?.visitKey === tableContext?.visitKey) return true;
      if (readAttempt(identity)) throw new Error('Hãy xử lý lần đặt chưa rõ kết quả trước khi đổi bàn.');
      if (itemsRef.current.length && !window.confirm('Giỏ hiện tại sẽ được giữ riêng. Chuyển sang giỏ của bàn mới?')) return false;
      selectTable(next);
      return true;
    },
    setItemNote: (productId, note) => updateCart({ type: 'setNote', productId, note }),
    mergeItems: (entries) => updateCart({ type: 'merge', entries }),
    completeCheckout: (snapshot) => updateCart({ type: 'complete', snapshot }),
    ...getCartTotals(items),
    addItem: (product) => updateCart({ type: 'add', product }),
    setQuantity: (productId, quantity) => updateCart({ type: 'setQuantity', productId, quantity }),
    removeItem: (productId) => updateCart({ type: 'remove', productId }),
    clearCart: () => updateCart({ type: 'clear' }),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export default function CartProvider({ children }) {
  const { user, status } = useAuth();
  const baseIdentity = getCartIdentity(user, status);
  return <ScopedCart key={baseIdentity ?? 'unverified'} baseIdentity={baseIdentity}>{children}</ScopedCart>;
}

function ScopedCart({ baseIdentity, children }) {
  const storageKey = `order-management:table:v1:${baseIdentity}`;
  const [tableContext, setTableContext] = useState(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return null;
      const value = JSON.parse(raw);
      return value && /^[a-f\d]{64}$/.test(value.token) && typeof value.visitKey === 'string' ? value
        : { token: 'invalid', visitKey: 'invalid', name: 'Bàn chưa xác minh', code: '—' };
    } catch { return { token: 'invalid', visitKey: 'invalid', name: 'Bàn chưa xác minh', code: '—' }; }
  });
  function selectTable(next) {
    try {
      if (next) localStorage.setItem(storageKey, JSON.stringify(next));
      else localStorage.removeItem(storageKey);
    } catch { throw new Error('Không thể lưu bàn trên trình duyệt. Hãy cho phép lưu dữ liệu trước khi gọi món.'); }
    setTableContext(next);
  }
  const identity = baseIdentity ? `${baseIdentity}${tableContext ? `:table:${tableContext.token}:${tableContext.visitKey}` : ''}` : null;

  // Remount before rendering a different identity, including unverified bootstrap.
  // No effect-delay window can expose the previous customer's items.
  return (
    <SessionCartProvider key={identity ?? 'unverified'} identity={identity} baseIdentity={baseIdentity} tableContext={tableContext} selectTable={selectTable}>
      {children}
    </SessionCartProvider>
  );
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) {
    throw new Error('useCart phải được dùng bên trong CartProvider.');
  }
  return cart;
}
