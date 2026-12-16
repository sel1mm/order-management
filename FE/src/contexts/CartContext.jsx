import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { cartKey, readCart, writeCart } from './cartStorage.js';
import { useAuth } from './AuthContext.jsx';
import { cartReducer, getCartIdentity, getCartTotals } from './cartState.js';

const CartContext = createContext(null);

function SessionCartProvider({ identity, children }) {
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
    items, storageWarning, identity,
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
  const identity = getCartIdentity(user, status);

  // Remount before rendering a different identity, including unverified bootstrap.
  // No effect-delay window can expose the previous customer's items.
  return (
    <SessionCartProvider key={identity ?? 'unverified'} identity={identity}>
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
