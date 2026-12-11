import { Router } from 'express';
import * as adminController from '../controllers/admin.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';

const router = Router();
router.use(authenticate, authorizeRoles('admin'));

router.get('/stats', adminController.getStats);
router.get('/hospitals', adminController.getHospitals);
router.patch('/hospitals/:id/status', adminController.updateHospitalStatus);
router.get('/logs', adminController.getLogs);

export default router;
