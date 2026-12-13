import * as orders from '../services/orderService.js';

export async function getAdminOrders(req, res) {
  res.json({ success: true, data: await orders.getAdminOrders(req.actor, { status: req.query.status }) });
}
export async function getAdminOrder(req, res) {
  res.json({ success: true, data: await orders.getAdminOrder(req.actor, req.params.id) });
}
export async function updateOrderStatus(req, res) {
  res.json({ success: true, data: await orders.updateOrderStatus(req.actor, req.params.id, req.body) });
}
