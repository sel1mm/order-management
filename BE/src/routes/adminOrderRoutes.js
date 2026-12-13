import { Router } from 'express';
import * as controller from '../controllers/adminOrderController.js';
import { requireAuth, requireRole } from '../middlewares/authMiddleware.js';
import { noBody, noQuery } from '../middlewares/requestValidation.js';
import { appError } from '../utils/appError.js';

const router = Router();
router.use(requireAuth, requireRole('ADMIN'));
router.get('/', noBody, (req, res, next) => {
  if (Object.keys(req.query).some((key) => key !== 'status')) throw appError(400, 'INVALID_INPUT');
  next();
}, controller.getAdminOrders);
router.get('/:id', noQuery, noBody, controller.getAdminOrder);
router.patch('/:id/status', noQuery, controller.updateOrderStatus);
export default router;
