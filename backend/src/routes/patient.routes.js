import { Router } from 'express';
import * as patientController from '../controllers/patient.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { upload } from '../middlewares/upload.middleware.js';

const router = Router();
router.use(authenticate, authorizeRoles('patient'));

router.get('/me', patientController.getMyProfile);
router.put('/me', patientController.updateMyProfile);
router.get('/me/records', patientController.getMyRecords);
router.get('/me/reports', patientController.getMyReports);
router.post('/me/reports', upload.single('file'), patientController.uploadReport);

export default router;
