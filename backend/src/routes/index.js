import { Router } from 'express';
import authRoutes from './auth.routes.js';
import patientRoutes from './patient.routes.js';
import hospitalRoutes from './hospital.routes.js';
import appointmentRoutes from './appointment.routes.js';
import emergencyRoutes from './emergency.routes.js';
import qrRoutes from './qr.routes.js';
import adminRoutes from './admin.routes.js';
import dataRoutes from './data.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, status: 'ok', service: 'sanjeevani-api' });
});

router.use('/auth', authRoutes);
router.use('/patients', patientRoutes);
router.use('/hospitals', hospitalRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/emergency', emergencyRoutes);
router.use('/qr', qrRoutes);
router.use('/admin', adminRoutes);
router.use('/data', dataRoutes);

export default router;
