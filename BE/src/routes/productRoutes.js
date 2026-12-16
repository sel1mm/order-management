import { Router } from 'express';
import * as controller from '../controllers/productController.js';
import { optionalAuth, requireAuth, requireRole } from '../middlewares/authMiddleware.js';
import { noBody, noQuery } from '../middlewares/requestValidation.js';

const router = Router();
router.get('/', optionalAuth, noBody, controller.listProducts);
router.get('/:id', optionalAuth, noQuery, noBody, controller.getProduct);
router.post('/', requireAuth, requireRole('ADMIN'), noQuery, controller.createProduct);
router.patch('/:id', requireAuth, requireRole('ADMIN'), noQuery, controller.updateProduct);
router.delete('/:id', requireAuth, requireRole('ADMIN'), noQuery, noBody, controller.deleteProduct);
export default router;
