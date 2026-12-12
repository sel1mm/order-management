import { createContext, useContext, useRef, useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import { cartReducer, getCartIdentity, getCartTotals } from './cartState.js';

const CartContext = createContext(null);

function SessionCartProvider({ identity, children }) {
  const [items, setItems] = useState([]);
  const itemsRef = useRef(items);

  function updateCart(action) {
    if (!identity) {
      throw new Error('Vui lòng đăng nhập tài khoản khách hàng để sử dụng giỏ.');
    }
    // Validate synchronously so the calling page can display an action error.
    // The ref also preserves consecutive actions before React renders again.
    const nextItems = cartReducer(itemsRef.current, action);
    itemsRef.current = nextItems;
    setItems(nextItems);
  }

  const value = {
    items,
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
