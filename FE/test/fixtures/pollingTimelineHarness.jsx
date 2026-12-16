import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import useOrderPolling from '../../src/hooks/useOrderPolling.js';
import OrderTimeline from '../../src/components/orders/OrderTimeline.jsx';

const nativeTimeout = window.setTimeout.bind(window);
window.setTimeout = (callback, ms, ...args) => nativeTimeout(callback, ms >= 5000 ? 30 : ms, ...args);
const delay = (ms) => new Promise((resolve) => nativeTimeout(resolve, ms));
let hidden = false;
Object.defineProperty(document, 'hidden', { get: () => hidden, configurable: true });
let calls = 0; let inFlight = 0; let maximum = 0; let fail = false; let status = 'PENDING'; let last;
window.pollRequest = async (id, signal) => {
  calls += 1; inFlight += 1; maximum = Math.max(maximum, inFlight);
  await delay(15); inFlight -= 1;
  if (signal.aborted) throw new Error('aborted');
  if (fail) throw new Error('network');
  return { id, status, createdAt: '2026-12-01T00:00:00Z', updatedAt: '2026-12-02T00:00:00Z' };
};
function Probe({ enabled = true }) {
  const tracking = useOrderPolling({ enabled, id: 'test', identity: 'user', onOrder: (value) => { last = value; } });
  return <p>{tracking.error || 'connected'}</p>;
}
const root = createRoot(document.getElementById('root'));
function check(value, message) { if (!value) throw new Error(message); }
async function run() {
  flushSync(() => root.render(<Probe />)); await delay(120);
  check(calls > 0 && maximum === 1 && last.status === 'PENDING', 'sequential polling');
  hidden = true; document.dispatchEvent(new Event('visibilitychange')); await delay(40); const stopped = calls; await delay(90); check(calls === stopped, 'hidden polling stopped');
  hidden = false; document.dispatchEvent(new Event('visibilitychange')); await delay(60); check(calls > stopped, 'foreground refresh');
  fail = true; await delay(100); check(document.body.textContent.includes('Cập nhật thất bại') && last.status === 'PENDING', 'network retains last good order');
  fail = false; status = 'CONFIRMED'; await delay(100); const terminal = calls; await delay(100); check(calls === terminal && last.status === 'CONFIRMED', 'terminal stops');
  flushSync(() => root.render(<Probe enabled={false} />)); const disabled = calls; await delay(90); check(calls === disabled, 'disabled stops');
  for (const current of ['PENDING', 'CONFIRMED', 'CANCELLED', 'REJECTED']) {
    flushSync(() => root.render(<OrderTimeline order={{ status: current, createdAt: '2026-12-01T00:00:00Z', updatedAt: '2026-12-02T00:00:00Z' }} />));
    check(document.querySelectorAll('li').length === (current === 'PENDING' ? 2 : 3), 'timeline truthful count ' + current);
    check(document.body.textContent.includes('Cập nhật lần cuối'), 'timestamp honest');
  }
  flushSync(() => root.render(<Probe />)); await delay(40);
  flushSync(() => root.unmount()); const unmounted = calls; await delay(80);
  check(calls === unmounted, 'unmount stops');
  document.body.dataset.result = 'pass';
}
run().catch((error) => { document.body.dataset.result = 'fail'; document.body.dataset.testError = error.message; });
