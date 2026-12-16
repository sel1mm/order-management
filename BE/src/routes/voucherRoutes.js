import { Router } from 'express';
import * as controller from '../controllers/voucherController.js';
import { requireAuth, requireRole } from '../middlewares/authMiddleware.js';
import { noBody, noQuery } from '../middlewares/requestValidation.js';

const router = Router();
router.post('/validate', noQuery, controller.previewVoucher);
router.use(requireAuth, requireRole('ADMIN'));
router.get('/', noQuery, noBody, controller.listVouchers);
router.post('/', noQuery, controller.createVoucher);
router.patch('/:id', noQuery, controller.updateVoucher);
router.delete('/:id', noQuery, noBody, controller.deleteVoucher);
export default router;
