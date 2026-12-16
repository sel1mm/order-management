import { Router } from 'express';
import * as controller from '../controllers/orderController.js';
import { requireAuth, requireRole } from '../middlewares/authMiddleware.js';
import { noBody, noQuery } from '../middlewares/requestValidation.js';

const router = Router();
router.post('/guest', noQuery, controller.createGuestOrder);
router.get('/guest/:id', noQuery, noBody, controller.getGuestOrder);
router.use(requireAuth, requireRole('USER'));
router.post('/', noQuery, controller.createOrder);
router.get('/my-orders', noBody, controller.getMyOrders);
// PARKED BY VU: restore statistics only on explicit uncomment request.
// router.get('/my-orders/statistics', noBody, controller.getMyOrderStatistics);
router.get('/my-orders/:id', noQuery, noBody, controller.getMyOrder);
router.patch('/my-orders/:id', noQuery, controller.updateMyOrder);
router.patch('/my-orders/:id/cancel', noQuery, controller.cancelMyOrder);
export default router;
