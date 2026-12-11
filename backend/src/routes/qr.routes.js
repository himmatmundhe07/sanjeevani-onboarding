import { Router } from 'express';
import * as qrController from '../controllers/qr.controller.js';

const router = Router();
router.get('/:patientId', qrController.getPublicQRProfile);

export default router;
