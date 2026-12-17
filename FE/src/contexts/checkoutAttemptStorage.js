const memory = new Map();
const key = (id) => `order-management:checkout:v1:${id}`;
export function readAttempt(id) {
  let raw;
  if (memory.has(id)) return memory.get(id);
  try { raw = localStorage.getItem(key(id)); }
  catch { return null; }
  try {
    if (!raw) return memory.get(id) ?? null;
    const value = JSON.parse(raw);
    if (value.version !== 1 || !/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(value.idempotencyKey)
      || !Number.isFinite(value.createdAt) || !value.payload || !Array.isArray(value.payload.items)
      || value.payload.items.length < 1 || value.payload.items.length > 20
      || new Set(value.payload.items.map((item) => item.productId)).size !== value.payload.items.length
      || value.payload.items.some((item) => !/^[a-f\d]{24}$/.test(item.productId) || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 99)
      || typeof value.payload.note !== 'string' || value.payload.note.length > 500
      || !Number.isSafeInteger(value.payload.expectedTotalAmount) || value.payload.expectedTotalAmount <= 0) throw new Error();
    if ((id === 'guest' || id.startsWith('guest:table:')) && (typeof value.guestToken !== 'string' || !/^[a-f\d]{64}$/.test(value.guestToken))) throw new Error();
    if (id.includes(':table:') && (!value.payload.tableContext
      || !/^[a-f\d]{64}$/.test(value.payload.tableContext.token)
      || typeof value.payload.tableContext.visitKey !== 'string'
      || !id.endsWith(`:table:${value.payload.tableContext.token}:${value.payload.tableContext.visitKey}`))) throw new Error();
    if (value.payload.items.some((item) => item.note !== undefined && (typeof item.note !== 'string' || item.note.trim().length > 200))) throw new Error();
    return { version: 1, idempotencyKey: value.idempotencyKey, createdAt: value.createdAt, ...((id === 'guest' || id.startsWith('guest:table:')) ? { guestToken: value.guestToken } : {}), payload: {
      items: value.payload.items.map(({ productId, quantity, note }) => ({ productId, quantity, ...(note ? { note: note.trim() } : {}) })),
      note: value.payload.note, expectedTotalAmount: value.payload.expectedTotalAmount,
      ...(value.payload.voucherCode ? { voucherCode: value.payload.voucherCode } : {}),
      ...(value.payload.tableContext ? { tableContext: value.payload.tableContext } : {}),
    } };
  } catch {
    // Do not silently discard an unreadable record: it may represent an inserted
    // order whose response was lost. Require explicit risk acknowledgement.
    return memory.get(id) ?? { invalid: true };
  }
}
export function saveAttempt(id, attempt) {
  try {
    localStorage.setItem(key(id), JSON.stringify(attempt)); memory.delete(id); return true;
  } catch { memory.set(id, attempt); return false; }
}
export function clearAttempt(id) {
  memory.delete(id);
  try { localStorage.removeItem(key(id)); } catch { /* In-memory attempt still completes. */ }
}
