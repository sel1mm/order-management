import { Router } from 'express';
import * as controller from '../controllers/adminOrderController.js';
import { requireAuth, requireRole } from '../middlewares/authMiddleware.js';
import { noBody, noQuery } from '../middlewares/requestValidation.js';

const router = Router();
router.use(requireAuth, requireRole('ADMIN'));
router.get('/', noBody, controller.getAdminOrders);
router.get('/:id', noQuery, noBody, controller.getAdminOrder);
router.patch('/:id/status', noQuery, controller.updateOrderStatus);
export default router;
