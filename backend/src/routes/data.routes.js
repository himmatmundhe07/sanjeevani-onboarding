import { Router } from 'express';
import * as dataController from '../controllers/data.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();
router.use(authenticate);

router.post('/:collection/query', dataController.queryCollection);
router.post('/:collection/insert', dataController.insertCollection);
router.patch('/:collection/update', dataController.updateCollection);
router.post('/:collection/delete', dataController.deleteCollection);

export default router;
