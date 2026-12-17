import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import * as orders from '../api/orderApi.js';
import { listProducts } from '../api/productApi.js';
import OrderCode from '../components/common/OrderCode.jsx';
import AddMoreButton from '../components/orders/AddMoreButton.jsx';
import ActionDialog from '../components/common/ActionDialog.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import OrderSummary from '../components/orders/OrderSummary.jsx';
import OrderItemsForm from '../components/orders/OrderItemsForm.jsx';
import './OrderDetailPage.css';
import { useAuth } from '../contexts/AuthContext.jsx';
import useOrderPolling from '../hooks/useOrderPolling.js';
import OrderTimeline from '../components/orders/OrderTimeline.jsx';
import ReorderPreview from '../components/orders/ReorderPreview.jsx';

export default function OrderDetailPage({ mode }) {
  const { id } = useParams();
  const admin = mode === 'admin';
  const { user, status } = useAuth();
  const [reordering, setReordering] = useState(false);
  const [trackingMessage, setTrackingMessage] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [draft, setDraft] = useState([]);
  const [editVersion, setEditVersion] = useState(null);
  const [note, setNote] = useState('');
  const [products, setProducts] = useState(null);
  const [productId, setProductId] = useState('');
  const [revision, setRevision] = useState(0);
  const lock = useRef(false);
  const requestScope = useRef('');
  requestScope.current = `${user?.id}:${id}:${admin}`;
  useEffect(() => () => { requestScope.current = ''; }, []);
  const tracking = useOrderPolling({ enabled: !admin && !loading && status === 'authenticated' && order?.id === id && order?.status === 'PENDING', id, identity: user?.id,
    onOrder: (next) => {
      if (next.status !== order?.status) setTrackingMessage(next.status === 'CONFIRMED' ? 'Đơn hàng của bạn đã được cửa hàng xác nhận.' : next.status === 'REJECTED' ? 'Đơn hàng của bạn đã bị từ chối.' : 'Trạng thái đơn hàng đã thay đổi.');
      setOrder(next);
    },
  });
  useEffect(() => {
    const controller = new AbortController(); setLoading(true);
    (admin ? orders.getAdminOrder : orders.getMyOrder)(id, { signal: controller.signal }).then((next) => { if (!controller.signal.aborted) setOrder(next); })
      .catch((failure) => { if (!controller.signal.aborted) setError(failure.response?.data?.message || 'Không thể tải đơn.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id, admin, revision, user?.id]);
  useEffect(() => {
    if (!admin) { setOrder(null); setEditing(false); setCancelling(false); setReordering(false); setTrackingMessage(''); }
  }, [id, user?.id, admin]);
  useEffect(() => {
    if (!editing) return undefined;
    const controller = new AbortController(); setProducts(null);
    listProducts({ signal: controller.signal }).then(setProducts)
      .catch(() => { if (!controller.signal.aborted) setError('Không thể tải giá hiện tại. Hãy thử mở chỉnh sửa lại.'); });
    return () => controller.abort();
  }, [editing, revision]);
  async function mutate(action) {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError('');
    const scope = requestScope.current;
    try {
      const updated = await action();
      if (scope !== requestScope.current) return;
      setOrder(updated); setEditing(false); setCancelling(false);
    }
    catch (failure) {
      if (scope !== requestScope.current) return;
      setError(failure.response?.data?.message || 'Không thể lưu thay đổi. Bản nháp được giữ nguyên.');
      if (failure.response?.status === 409) setRevision((value) => value + 1);
    } finally { lock.current = false; setBusy(false); }
  }
  function beginEdit() {
    setDraft(order.items.map((item) => ({ ...item, quantity: String(item.quantity) })));
    setNote(order.note); setEditVersion(order.version); setEditing(true); setError('');
  }
  const currentItems = draft.map((item) => {
    const product = products?.find((entry) => entry.id === item.productId);
    return { ...item, unitPrice: product?.price ?? item.unitPrice, subtotal: (product?.price ?? item.unitPrice) * Number(item.quantity) };
  });
  const valid = products && draft.length > 0 && draft.length <= 20 && note.length <= 500
    && draft.every((item) => (item.note ?? '').trim().length <= 200 && /^\d+$/.test(item.quantity) && Number(item.quantity) >= 1 && Number(item.quantity) <= 99
      && products.some((product) => product.id === item.productId && product.isActive && product.isAvailable));
  const total = valid ? currentItems.reduce((sum, item) => sum + item.subtotal, 0) : 0;
  return <main className="order-detail"><h1>Chi tiết đơn</h1>
    {order?.tableName && <p>Bàn: {order.tableName} · {order.tableCode} {!admin && <AddMoreButton order={order} />}{admin && <Link className="ui-button" to={`/admin/tables/${order.tableId}`}>Xem bàn và phiên</Link>}</p>}<div className="order-detail__id" data-order-id={order?.id}><OrderCode code={order?.orderCode} /></div>
    <div className="order-detail__toolbar">
      <Link className="ui-button ui-button--secondary" to={admin ? '/admin/orders' : '/orders'}>Quay lại danh sách</Link>
      <button className="ui-button" disabled={busy || loading} onClick={() => { setError(''); setRevision((value) => value + 1); }}>Tải lại</button>
    </div>
    {error && !editing && !cancelling && <p role="alert">{error}</p>}
    {loading ? <p role="status">Đang tải...</p> : order && <>
      <StatusBadge status={order.status} /><p>Ngày tạo: {new Date(order.createdAt).toLocaleString('vi-VN')}</p>
      {admin && <p>Khách: {order.customerType === 'GUEST' ? 'Khách vãng lai' : order.customer?.name ?? 'Tài khoản không còn tồn tại'} {order.customer?.email && `· ${order.customer.email}`}</p>}
      <OrderSummary items={order.items} totalAmount={order.totalAmount} subtotalAmount={order.subtotalAmount} discountAmount={order.discountAmount} voucher={order.voucher} note={order.note} />
      {!admin && order.id === id && <>
        <p role="status">{order.status === 'PENDING' ? 'Đang chờ cửa hàng xác nhận. Trạng thái được cập nhật tự động.' : 'Đã dừng tự động theo dõi.'} {tracking.updatedAt && `Dữ liệu cập nhật: ${new Date(tracking.updatedAt).toLocaleTimeString('vi-VN')}`}</p>
        {tracking.error && <p role="status">{tracking.error}</p>}
        {trackingMessage && <p role="status">{trackingMessage}</p>}
        <OrderTimeline order={order} />
        <button className="ui-button" onClick={() => setReordering(true)}>Mua lại</button>
        {reordering && <ReorderPreview orderId={id} onClose={() => setReordering(false)} />}
      </>}
      {order.status === 'PENDING' && !editing && <div className="order-detail__actions">
        {admin ? ['CONFIRMED', 'REJECTED'].map((status) => <button key={status} className={`ui-button ${status === 'CONFIRMED' ? 'ui-button--primary' : 'ui-button--danger'}`} disabled={busy} onClick={() => {
          if (window.confirm(status === 'CONFIRMED' ? 'Xác nhận đơn này?' : 'Từ chối đơn này?')) void mutate(() => orders.updateOrderStatus(id, { status, version: order.version }));
        }}>{status === 'CONFIRMED' ? 'Xác nhận' : 'Từ chối'}</button>) : <>
          <button className="ui-button" disabled={busy} onClick={beginEdit}>Sửa đơn</button>
          <button className="ui-button ui-button--danger" disabled={busy} onClick={() => { setError(''); setCancelling(true); }}>Hủy đơn</button></>}
      </div>}
      {cancelling && <ActionDialog title="Hủy đơn hàng" busy={busy} onClose={() => setCancelling(false)}>
        <p>Bạn muốn hủy đơn {order.orderCode}? Thao tác này không thể khôi phục.</p>
        {error && <p role="alert">{error}</p>}
        {order.status !== 'PENDING' && <p role="alert">Đơn không còn chờ xác nhận, không thể hủy.</p>}
        <div className="action-dialog__actions"><button type="button" className="ui-button" disabled={busy} onClick={() => setCancelling(false)}>Giữ đơn</button>
          <button type="button" className="ui-button ui-button--danger" disabled={busy || order.status !== 'PENDING'} onClick={() => void mutate(() => orders.cancelMyOrder(id, { version: order.version }))}>Xác nhận hủy</button></div>
      </ActionDialog>}
      {editing && <ActionDialog title="Chỉnh sửa đơn hàng" busy={busy} onClose={() => setEditing(false)}>
        {error && <p role="alert">{error}</p>}
        <form onSubmit={(event) => {
        event.preventDefault(); if (!valid || order.status !== 'PENDING') return;
        void mutate(() => orders.updateMyOrder(id, { items: draft.map((item) => ({ productId: item.productId, quantity: Number(item.quantity), note: item.note?.trim() ?? '' })), note, version: editVersion, expectedTotalAmount: total }));
      }}>
        <h2>Chỉnh sửa toàn bộ đơn</h2><p>Giá món được cập nhật theo thực đơn hiện tại, kể cả khi chỉ sửa ghi chú. Hãy kiểm tra tổng tiền trước khi lưu. Nếu đơn vừa thay đổi, nội dung bạn nhập vẫn được giữ lại.</p>
        {editVersion !== order.version && <p role="alert">Đơn đã được cập nhật. Hãy đối chiếu thông tin mới phía trên trước khi tiếp tục. <button type="button" className="ui-button" disabled={busy || order.status !== 'PENDING'} onClick={() => setEditVersion(order.version)}>Đã kiểm tra, tiếp tục chỉnh sửa</button></p>}
        {!products && <p role="status">Đang tải giá hiện tại...</p>}
        <OrderItemsForm draftItems={draft} products={products} disabled={busy} onChange={setDraft} onRemove={(removed) => { if (window.confirm('Bỏ món khỏi bản nháp?')) setDraft(draft.filter((item) => item.productId !== removed)); }} />
        <label htmlFor="detail-product">Thêm hoặc thay món</label><select className="ui-input" id="detail-product" value={productId} disabled={busy || !products} onChange={(event) => setProductId(event.target.value)}>
          <option value="">Chọn món</option>{products?.filter((product) => product.isAvailable && !draft.some((item) => item.productId === product.id)).map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
        </select><button type="button" className="ui-button" disabled={busy || !productId || draft.length >= 20} onClick={() => {
          const product = products.find((entry) => entry.id === productId);
          setDraft([...draft, { productId: product.id, productName: product.name, unitPrice: product.price, quantity: '1' }]); setProductId('');
        }}>Thêm món</button>
        <label htmlFor="detail-note">Ghi chú</label><textarea className="ui-input" id="detail-note" value={note} maxLength={500} disabled={busy} onChange={(event) => setNote(event.target.value)} />
        {valid && <OrderSummary items={currentItems} totalAmount={total} note={note} priceSource="preview" />}
        <button className="ui-button ui-button--primary" disabled={busy || !valid || order.status !== 'PENDING'}>Lưu đơn</button>
        <button type="button" className="ui-button" disabled={busy} onClick={() => setEditing(false)}>Bỏ chỉnh sửa</button>
      </form></ActionDialog>}
    </>}
  </main>;
}
