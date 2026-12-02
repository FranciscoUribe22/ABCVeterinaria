import { Router } from 'express';
import * as catalogController from '../controllers/catalogController.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

router.use(authenticate);
router.get('/products', catalogController.products);
router.get('/services', catalogController.services);

export default router;
