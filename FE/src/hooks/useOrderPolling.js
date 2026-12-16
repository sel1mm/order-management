import { useEffect, useRef, useState } from 'react';
import { getMyOrder } from '../api/orderApi.js';

export default function useOrderPolling({ enabled, id, identity, onOrder, loadOrder = getMyOrder }) {
  const callback = useRef(onOrder);
  callback.current = onOrder;
  const [tracking, setTracking] = useState({ updatedAt: null, error: '' });
  useEffect(() => {
    if (!enabled || !identity) return undefined;
    let disposed = false;
    let timer;
    let controller;
    let running = false;
    let failures = 0;
    let terminal = false;
    let foregroundRefresh = false;
    setTracking({ updatedAt: Date.now(), error: '' });
    async function refresh() {
      if (disposed || terminal || running || document.hidden) return;
      running = true; controller = new AbortController();
      try {
        const order = await loadOrder(id, { signal: controller.signal });
        if (!disposed && !controller.signal.aborted) {
          failures = 0; callback.current(order);
          setTracking({ updatedAt: Date.now(), error: '' });
          if (order.status !== 'PENDING') { terminal = true; return; }
        }
      } catch {
        if (!disposed && !controller.signal.aborted) {
          failures += 1;
          setTracking((previous) => ({ ...previous, error: 'Cập nhật thất bại; dữ liệu gần nhất được giữ lại. Đang chờ thử lại.' }));
        }
      } finally {
        running = false;
        if (!disposed && !terminal && !document.hidden) {
          clearTimeout(timer);
          timer = setTimeout(refresh, foregroundRefresh ? 0 : Math.min(30000, 5000 * (2 ** Math.min(failures, 3))));
          foregroundRefresh = false;
        }
      }
    }
    const visibility = () => {
      clearTimeout(timer);
      if (document.hidden) controller?.abort();
      else {
        // Let the current request settle before the immediate foreground refresh.
        if (running) foregroundRefresh = true;
        else void refresh();
      }
    };
    timer = setTimeout(refresh, 5000);
    document.addEventListener('visibilitychange', visibility);
    return () => { disposed = true; clearTimeout(timer); controller?.abort(); document.removeEventListener('visibilitychange', visibility); };
  }, [enabled, id, identity, loadOrder]);
  return tracking;
}
