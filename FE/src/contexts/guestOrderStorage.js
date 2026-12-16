const prefix = 'order-management:guest-order:v1:';
const memory = new Map();
export function createGuestToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) => byte.toString(16).padStart(2, '0')).join('');
}
export function saveGuestOrder(id, token) {
  memory.set(id, token);
  try { localStorage.setItem(`${prefix}${id}`, token); return true; } catch { return false; }
}
export function readGuestToken(id) {
  try { return memory.get(id) || localStorage.getItem(`${prefix}${id}`) || ''; }
  catch { return memory.get(id) || ''; }
}
