import { Router } from 'express';
import * as appointmentController from '../controllers/appointmentController.js';
import { authenticate, requireRole } from '../middlewares/auth.js';

const router = Router();

router.use(authenticate, requireRole('CLIENT'));

router.post('/', appointmentController.create);
router.get('/', appointmentController.listMine);
router.patch('/:id/choose', appointmentController.choose);
router.patch('/:id/cancel', appointmentController.cancel);

export default router;
