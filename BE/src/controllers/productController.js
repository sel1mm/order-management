import * as products from '../services/productService.js';
import { validateProductInput } from '../validators/productValidator.js';

export async function listProducts(req, res) {
  const data = await products.listProducts({
    category: req.query.category,
    includeInactive: req.query.includeInactive === 'true',
    actor: req.actor,
  });
  res.json({ success: true, data });
}

export async function getProduct(req, res) {
  res.json({ success: true, data: await products.getProduct(req.params.id, { actor: req.actor }) });
}

export async function createProduct(req, res) {
  const data = await products.createProduct(validateProductInput(req.body), req.actor);
  res.status(201).json({ success: true, data });
}

export async function updateProduct(req, res) {
  const data = await products.updateProduct(req.params.id, validateProductInput(req.body, { partial: true }), req.actor);
  res.json({ success: true, data });
}

export async function deleteProduct(req, res) {
  await products.deleteProduct(req.params.id, req.actor);
  res.status(204).end();
}
