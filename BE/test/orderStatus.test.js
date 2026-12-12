import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ORDER_STATUSES, isOrderStatus } from '../src/constants/orderStatus.js';
import { ORDER_STATUSES as FE_ORDER_STATUSES, ORDER_STATUS_PRESENTATION } from '../../FE/src/constants/orderStatus.js';

test('BE and FE share the approved order status values', () => {
  assert.deepEqual(ORDER_STATUSES, ['PENDING', 'CONFIRMED', 'CANCELLED', 'REJECTED']);
  assert.deepEqual(Object.values(FE_ORDER_STATUSES), ORDER_STATUSES);
  assert.deepEqual(Object.keys(ORDER_STATUS_PRESENTATION), ORDER_STATUSES);
});

test('order status validation accepts only defined enum values', () => {
  for (const status of ORDER_STATUSES) {
    assert.equal(isOrderStatus(status), true);
  }

  assert.equal(isOrderStatus('COMPLETED'), false);
  assert.equal(isOrderStatus('pending'), false);
  assert.equal(isOrderStatus(undefined), false);
});

test('status presentation uses the approved labels and palette', () => {
  assert.deepEqual(ORDER_STATUS_PRESENTATION, {
    PENDING: { label: 'Chờ xác nhận', text: '#854d0e', background: '#fef3c7' },
    CONFIRMED: { label: 'Đã xác nhận', text: '#166534', background: '#dcfce7' },
    CANCELLED: { label: 'Khách đã hủy', text: '#595959', background: '#eeeeee' },
    REJECTED: { label: 'Đã từ chối', text: '#b00020', background: '#fff1f2' },
  });
  assert.notEqual(ORDER_STATUS_PRESENTATION.CONFIRMED.label, 'Hoàn thành');
});
