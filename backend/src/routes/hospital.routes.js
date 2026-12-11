import { Router } from 'express';
import * as hospitalController from '../controllers/hospital.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { requireApprovedHospital } from '../middlewares/hospitalStatus.middleware.js';

const router = Router();
router.use(authenticate, authorizeRoles('hospital_admin'));

router.post('/register', hospitalController.registerHospital);

router.use('/me', requireApprovedHospital);
router.get('/me/overview', hospitalController.getOverview);
router.get('/me/beds', hospitalController.getBeds);
router.patch('/me/beds/:bedId', hospitalController.updateBed);
router.get('/me/staff', hospitalController.getStaff);
router.get('/me/inventory', hospitalController.getInventory);
router.get('/me/bills', hospitalController.getBills);

export default router;
