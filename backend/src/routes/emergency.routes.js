import { Router } from 'express';
import * as emergencyController from '../controllers/emergency.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';

const router = Router();
router.post('/sos', authenticate, authorizeRoles('patient'), emergencyController.triggerEmergencyAlert);

export default router;
