const maxItems = 20;
const maxQuantity = 99;
const maxPrice = 10000000;

function validateQuantity(quantity) {
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > maxQuantity) {
    throw new Error('Số lượng phải là số nguyên từ 1 đến 99.');
  }
}

export function getCartIdentity(user, status) {
  if (status === 'anonymous') return 'guest';
  return status === 'authenticated' && user?.role === 'USER'
    && typeof user.id === 'string' && user.id.length > 0 ? user.id : null;
}

export function cartReducer(items, action) {
  switch (action.type) {
    case 'add': {
      const product = action.product;
      if (!product || typeof product.id !== 'string' || !/^[a-f\d]{24}$/i.test(product.id)
        || typeof product.name !== 'string' || !product.name.trim()
        || !Number.isSafeInteger(product.price) || product.price < 1 || product.price > maxPrice
        || product.isActive !== true || product.isAvailable !== true) {
        throw new Error('Món không hợp lệ hoặc hiện không thể đặt.');
      }
      const existing = items.find((item) => item.productId === product.id);
      if (existing) {
        validateQuantity(existing.quantity + 1);
        // Keep the existing preview price until the page explicitly refreshes products.
        return items.map((item) => item === existing
          ? { ...item, quantity: item.quantity + 1 } : item);
      }
      if (items.length >= maxItems) {
        throw new Error('Giỏ hàng chỉ được có tối đa 20 món khác nhau.');
      }
      // Copy only preview fields: never retain a mutable Product DTO or server snapshots.
      return [...items, {
        productId: product.id,
        productName: product.name.trim(),
        unitPrice: product.price,
        quantity: 1,
        note: '',
      }];
    }
    case 'merge': {
      // Reduce into a private copy; any invalid line rejects the entire batch.
      let next = items.map((item) => ({ ...item }));
      if (!Array.isArray(action.entries) || !action.entries.length) throw new Error('Không có món hợp lệ để thêm.');
      for (const { product, quantity, note = '' } of action.entries) {
        if (typeof note !== 'string' || note.trim().length > 200) throw new Error('Ghi chú món tối đa 200 ký tự.');
        validateQuantity(quantity);
        // Validate even when the Product already exists; do not trust batch callers.
        cartReducer([], { type: 'add', product });
        const existing = next.find((item) => item.productId === product.id);
        if (existing && (existing.note ?? '').trim() !== note.trim()) throw new Error(`Món ${product.name} có ghi chú khác trong giỏ. Hãy kiểm tra ghi chú trước khi thêm.`);
        const total = (existing?.quantity ?? 0) + quantity;
        validateQuantity(total);
        if (!existing) next = cartReducer(next, { type: 'add', product });
        next = next.map((item) => item.productId === product.id ? { ...item, quantity: total, note: note.trim() } : item);
      }
      return next;
    }
    case 'complete':
      return items.flatMap((item) => {
        const purchased = action.snapshot.find((entry) => entry.productId === item.productId);
        const quantity = item.quantity - (purchased?.quantity ?? 0);
        return quantity > 0 ? [{ ...item, quantity }] : [];
      });
    case 'setNote': {
      if (typeof action.note !== 'string' || action.note.trim().length > 200) throw new Error('Ghi chú món tối đa 200 ký tự.');
      return items.map((item) => item.productId === action.productId ? { ...item, note: action.note } : item);
    }
    case 'setQuantity': {
      validateQuantity(action.quantity);
      return items.map((item) => item.productId === action.productId
        ? { ...item, quantity: action.quantity } : item);
    }
    case 'remove':
      return items.filter((item) => item.productId !== action.productId);
    case 'clear':
      return [];
    default:
      throw new Error('Thao tác giỏ hàng không hợp lệ.');
  }
}

export function getCartTotals(items) {
  return items.reduce((totals, item) => {
    const subtotal = item.unitPrice * item.quantity;
    const totalAmount = totals.totalAmount + subtotal;
    if (!Number.isSafeInteger(subtotal) || !Number.isSafeInteger(totalAmount)) {
      throw new Error('Tổng tiền vượt giới hạn số nguyên an toàn.');
    }
    return { totalAmount, itemCount: totals.itemCount + item.quantity };
  }, { totalAmount: 0, itemCount: 0 });
}
