import { Router } from 'express';
import * as invoiceController from '../controllers/invoiceController.js';
import { authenticate, requireRole } from '../middlewares/auth.js';

const router = Router();

router.use(authenticate, requireRole('EMPLOYEE', 'ADMIN'));

router.post('/', invoiceController.create);
router.get('/', invoiceController.list);
router.get('/:id', invoiceController.get);

export default router;
