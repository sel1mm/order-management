const prefix = 'order-management:cart:v1:';
export const cartKey = (userId) => `${prefix}${userId}`;

export function validateCartItems(items) {
  if (!Array.isArray(items) || items.length > 20) throw new Error('Giỏ lưu không hợp lệ.');
  const ids = new Set();
  return items.map((item) => {
    if (!item || !/^[a-f\d]{24}$/i.test(item.productId) || ids.has(item.productId.toLowerCase())
      || typeof item.productName !== 'string' || !item.productName.trim() || item.productName.length > 100
      || !Number.isSafeInteger(item.unitPrice) || item.unitPrice < 1 || item.unitPrice > 10000000
      || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) throw new Error('Giỏ lưu không hợp lệ.');
    ids.add(item.productId.toLowerCase());
    return { productId: item.productId.toLowerCase(), productName: item.productName.trim(), unitPrice: item.unitPrice, quantity: item.quantity };
  });
}

export function readCart(userId) {
  if (!userId) return { items: [], warning: '' };
  try {
    const raw = localStorage.getItem(cartKey(userId));
    if (!raw) return { items: [], warning: '' };
    const data = JSON.parse(raw);
    if (data.version !== 1 || !Number.isFinite(data.updatedAt)) throw new Error();
    return { items: validateCartItems(data.items), warning: '' };
  } catch {
    return { items: [], warning: 'Không thể đọc giỏ lưu (storage bị chặn hoặc dữ liệu hỏng). Giỏ hiện tại chỉ được bảo đảm trong phiên này.' };
  }
}

export function writeCart(userId, items) {
  try {
    if (!items.length) localStorage.removeItem(cartKey(userId));
    else localStorage.setItem(cartKey(userId), JSON.stringify({ version: 1, items: validateCartItems(items), updatedAt: Date.now() }));
    return '';
  } catch { return 'Không thể lưu giỏ trên trình duyệt. Reload có thể mất thay đổi trong phiên này.'; }
}

export function removeStoredCart(userId) {
  try { localStorage.removeItem(cartKey(userId)); } catch { /* Memory is still cleared on logout. */ }
}
