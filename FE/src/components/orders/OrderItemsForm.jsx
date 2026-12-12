import { useId } from 'react';
import { formatCurrency } from '../../utils/formatCurrency.js';
import './OrderItemsForm.css';

// Quantities stay strings while typing. Parent validates before applying/saving.
export default function OrderItemsForm({ draftItems, products = null, onChange, onRemove, disabled = false }) {
  const id = useId();
  return (
    <div className="order-items-form">
      <p>Giá dự kiến, không phải giá đã lưu của đơn hàng.</p>
      <div className="ui-table-scroll order-items-form__scroll" tabIndex={0} role="region" aria-label="Các món đang chỉnh sửa">
        <table className="ui-table order-items-form__table">
          <caption>Các món trong bản nháp</caption>
          <thead><tr><th scope="col">Món</th><th scope="col">Giá dự kiến</th><th scope="col">Số lượng</th><th scope="col">Thao tác</th></tr></thead>
          <tbody>
            {draftItems.map((item) => {
              const product = products?.find((entry) => entry.id === item.productId);
              const unavailable = products !== null && (!product || !product.isActive || !product.isAvailable);
              const price = product?.price ?? item.unitPrice;
              const quantityId = `${id}-${item.productId}`;
              const invalid = !/^[0-9]+$/.test(String(item.quantity)) || Number(item.quantity) < 1 || Number(item.quantity) > 99;
              return (
                <tr key={item.productId}>
                  <th scope="row">{product?.name ?? item.productName}{unavailable && <p>Món hiện không thể đặt. Vui lòng bỏ hoặc thay món.</p>}</th>
                  <td>{formatCurrency(price)}{product && price !== item.unitPrice && <p>Giá đã thay đổi so với giỏ.</p>}</td>
                  <td>
                    <label htmlFor={quantityId}>Số lượng {item.productName}</label>
                    <input id={quantityId} className="ui-input order-items-form__quantity" type="text" inputMode="numeric"
                      value={item.quantity} disabled={disabled} aria-invalid={invalid} aria-describedby={`${quantityId}-help`}
                      onChange={(event) => onChange(draftItems.map((entry) => entry.productId === item.productId
                        ? { ...entry, quantity: event.target.value } : entry))} />
                    <p id={`${quantityId}-help`}>Số nguyên từ 1 đến 99; dùng nút Bỏ để xóa dòng.</p>
                  </td>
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
