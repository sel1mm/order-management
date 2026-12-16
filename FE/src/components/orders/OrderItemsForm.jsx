import { useId } from 'react';
import { formatCurrency } from '../../utils/formatCurrency.js';
import './OrderItemsForm.css';
import ProductImage from '../products/ProductImage.jsx';

// Quantities stay strings while typing. Parent validates before applying/saving.
export default function OrderItemsForm({ draftItems, products = null, onChange, onRemove, onNoteSave, disabled = false }) {
  const id = useId();
  return (
    <div className="order-items-form">
      <p className="ui-lead">Kiểm tra món và số lượng trước khi đặt. Giá được xác nhận khi gửi đơn.</p>
      <div className="ui-table-scroll order-items-form__scroll" tabIndex={0} role="region" aria-label="Các món đang chỉnh sửa">
        <table className="ui-table order-items-form__table">
          <caption>Các món trong bản nháp</caption>
          <thead><tr><th scope="col">Món</th><th scope="col">Giá dự kiến</th><th scope="col">Số lượng</th><th scope="col">Thành tiền</th><th scope="col">Thao tác</th></tr></thead>
          <tbody>
            {draftItems.map((item) => {
              const product = products?.find((entry) => entry.id === item.productId);
              const unavailable = products !== null && (!product || !product.isActive || !product.isAvailable);
              const price = product?.price ?? item.unitPrice;
              const quantityId = `${id}-${item.productId}`;
              const invalid = !/^[0-9]+$/.test(String(item.quantity)) || Number(item.quantity) < 1 || Number(item.quantity) > 99;
              return (
                <tr key={item.productId}>
                  <th scope="row"><ProductImage src={product?.imageUrl} alt={product?.name ?? item.productName} className="order-items-form__image" />{product?.name ?? item.productName}{unavailable && <p>Món hiện không thể đặt. Vui lòng bỏ hoặc thay món.</p>}
                    {item.note && <p className="order-items-form__saved-note">{item.note}</p>}
                    <details className="order-items-form__note">
                    <summary className="ui-button ui-button--secondary">{item.note ? 'Sửa ghi chú' : 'Thêm ghi chú'}</summary>
                    <label className="ui-field" htmlFor={`${quantityId}-note`}>Ghi chú món</label>
                    <input id={`${quantityId}-note`} className="ui-input" placeholder="Ví dụ: ít đá, không hành" maxLength={200} value={item.note ?? ''} disabled={disabled}
                      onChange={(event) => { onChange(draftItems.map((entry) => entry.productId === item.productId ? { ...entry, note: event.target.value } : entry)); onNoteSave?.(item.productId, event.target.value); }} />
                    <button type="button" className="ui-button" disabled={disabled || !item.note} onClick={() => { onChange(draftItems.map((entry) => entry.productId === item.productId ? { ...entry, note: '' } : entry)); onNoteSave?.(item.productId, ''); }}>Xóa ghi chú</button>
                    </details>
                  </th>
                  <td>{formatCurrency(price)}{product && price !== item.unitPrice && <p>Giá đã thay đổi so với giỏ.</p>}</td>
                  <td>
                    <label htmlFor={quantityId}>Số lượng {item.productName}</label>
                    <div className="order-items-form__stepper">
                    <button type="button" className="ui-button" aria-label={`Giảm số lượng ${item.productName}`} disabled={disabled || invalid || Number(item.quantity) <= 1} onClick={() => onChange(draftItems.map((entry) => entry.productId === item.productId ? { ...entry, quantity: String(Number(item.quantity) - 1) } : entry))}>−</button>
                    <input id={quantityId} className="ui-input order-items-form__quantity" type="text" inputMode="numeric"
                      value={item.quantity} disabled={disabled} aria-invalid={invalid} aria-describedby={`${quantityId}-help`}
                      onChange={(event) => onChange(draftItems.map((entry) => entry.productId === item.productId
                        ? { ...entry, quantity: event.target.value } : entry))} />
                    <button type="button" className="ui-button" aria-label={`Tăng số lượng ${item.productName}`} disabled={disabled || invalid || Number(item.quantity) >= 99} onClick={() => onChange(draftItems.map((entry) => entry.productId === item.productId ? { ...entry, quantity: String(Number(item.quantity) + 1) } : entry))}>+</button>
                    </div>
                    <p className="order-items-form__help" id={`${quantityId}-help`}>Từ 1 đến 99</p>
                  </td>
                  <td>{invalid ? '—' : formatCurrency(price * Number(item.quantity))}</td>
                  <td><button type="button" className="ui-button ui-button--danger" disabled={disabled}
                    onClick={() => onRemove(item.productId)} aria-label={`Bỏ ${item.productName}`}>Bỏ</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
