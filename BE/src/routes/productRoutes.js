import { Router } from 'express';
import * as controller from '../controllers/productController.js';
import { optionalAuth, requireAuth, requireRole } from '../middlewares/authMiddleware.js';
import { noBody, noQuery } from '../middlewares/requestValidation.js';
import { appError } from '../utils/appError.js';

const router = Router();
router.get('/', optionalAuth, noBody, (req, res, next) => {
  if (Object.keys(req.query).some((key) => !['category', 'includeInactive'].includes(key))
    || (req.query.includeInactive !== undefined && !['true', 'false'].includes(req.query.includeInactive))) {
    throw appError(400, 'INVALID_INPUT');
  }
  next();
}, controller.listProducts);
router.get('/:id', optionalAuth, noQuery, noBody, controller.getProduct);
router.post('/', requireAuth, requireRole('ADMIN'), noQuery, controller.createProduct);
router.patch('/:id', requireAuth, requireRole('ADMIN'), noQuery, controller.updateProduct);
router.delete('/:id', requireAuth, requireRole('ADMIN'), noQuery, noBody, controller.deleteProduct);
export default router;
