import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { requireAuth } from '../middlewares/authMiddleware.js';
import { appError } from '../utils/appError.js';

const router = Router();

function noQuery(req, res, next) {
  if (Object.keys(req.query).length) throw appError(400, 'INVALID_INPUT');
  next();
}

function noBody(req, res, next) {
  if (req.body !== undefined) throw appError(400, 'INVALID_INPUT');
  next();
}

router.post('/register', noQuery, authController.register);
router.post('/login', noQuery, authController.login);
router.get('/me', requireAuth, noQuery, noBody, authController.getMe);
router.patch('/me', requireAuth, noQuery, authController.updateMe);
router.patch('/password', requireAuth, noQuery, authController.changePassword);

export default router;
