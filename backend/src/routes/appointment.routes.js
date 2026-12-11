import { Router } from 'express';
import * as appointmentController from '../controllers/appointment.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';

const router = Router();
router.use(authenticate);

router.get('/', appointmentController.listAppointments);
router.post('/', authorizeRoles('patient'), appointmentController.createAppointment);
router.patch('/:id/status', authorizeRoles('hospital_admin', 'patient'), appointmentController.updateAppointmentStatus);

export default router;
