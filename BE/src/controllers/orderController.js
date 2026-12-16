import * as orders from '../services/orderService.js';

export async function createGuestOrder(req, res) {
  const order = await orders.createGuestOrder(req.body, req.get('Idempotency-Key'), req.get('Guest-Order-Token'));
  res.status(order.$locals.replayed ? 200 : 201).json({ success: true, data: order });
}

export async function getGuestOrder(req, res) {
  res.json({ success: true, data: await orders.getGuestOrder(req.params.id, req.get('Guest-Order-Token')) });
}

export async function createOrder(req, res) {
  const order = await orders.createOrder(req.actor, req.body, req.get('Idempotency-Key'));
  res.status(order.$locals.replayed ? 200 : 201).json({ success: true, data: order });
}

export async function getMyOrderStatistics(req, res) {
  res.json({ success: true, data: await orders.getMyOrderStatistics(req.actor, req.query) });
}

export async function getMyOrders(req, res) {
  res.json({ success: true, ...await orders.getMyOrders(req.actor, req.query) });
}

export async function getMyOrder(req, res) {
  res.json({ success: true, data: await orders.getMyOrder(req.actor, req.params.id) });
}

export async function updateMyOrder(req, res) {
  res.json({ success: true, data: await orders.updateMyOrder(req.actor, req.params.id, req.body) });
}

export async function cancelMyOrder(req, res) {
  res.json({ success: true, data: await orders.cancelMyOrder(req.actor, req.params.id, req.body) });
}
