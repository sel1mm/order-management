import { Router } from 'express';
import * as controller from '../controllers/orderController.js';
import { requireAuth, requireRole } from '../middlewares/authMiddleware.js';
import { noBody, noQuery } from '../middlewares/requestValidation.js';

const router = Router();
router.use(requireAuth, requireRole('USER'), noQuery);
router.post('/', controller.createOrder);
router.get('/my-orders', noBody, controller.getMyOrders);
router.get('/my-orders/:id', noBody, controller.getMyOrder);
router.patch('/my-orders/:id', controller.updateMyOrder);
router.patch('/my-orders/:id/cancel', controller.cancelMyOrder);
export default router;
