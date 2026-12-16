import * as orders from '../services/orderService.js';

export async function createOrder(req, res) {
  res.status(201).json({ success: true, data: await orders.createOrder(req.actor, req.body) });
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
