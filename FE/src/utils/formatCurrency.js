const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
});

export function formatCurrency(amount) {
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new Error('Số tiền phải là số nguyên VND không âm và an toàn.');
  }
  return currencyFormatter.format(amount);
}
