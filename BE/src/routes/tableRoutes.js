import { Router } from 'express';
import * as controller from '../controllers/tableController.js';
import { requireAuth, requireRole } from '../middlewares/authMiddleware.js';
import { noBody, noQuery } from '../middlewares/requestValidation.js';

const router = Router();
router.get('/qr/:token', noQuery, noBody, controller.publicTable);
router.use(requireAuth, requireRole('ADMIN'), noQuery);
router.get('/', noBody, controller.list);
router.post('/', controller.create);
router.get('/:id', noBody, controller.detail);
router.patch('/:id', controller.update);
router.patch('/:id/status', controller.status);
router.post('/:id/qr', noBody, controller.qr);
router.post('/:id/close', noBody, controller.close);
export default router;
