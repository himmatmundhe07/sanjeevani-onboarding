import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as authController from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();
const otpLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 });

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.me);
router.post('/otp/send', otpLimiter, authController.sendOtp);
router.post('/otp/verify', otpLimiter, authController.verifyOtp);

export default router;
