import { Router } from 'express';
import * as employeeController from '../controllers/employeeController.js';
import * as appointmentController from '../controllers/appointmentController.js';
import { authenticate, requireRole } from '../middlewares/auth.js';

const router = Router();

router.use(authenticate, requireRole('EMPLOYEE', 'ADMIN'));

router.get('/clients', employeeController.listClients);
router.get('/clients/:id', employeeController.getClient);
router.post('/clients', employeeController.createOwnerPet);
router.post('/pets', employeeController.addPet);
router.get('/pets/:id', employeeController.getPet);

router.get('/expedientes', employeeController.listExpedientes);
router.get('/expedientes/:id', employeeController.getExpediente);
router.post('/expedientes', employeeController.openExpediente);
router.post('/expedientes/:id/orders', employeeController.createOrder);

router.get('/orders', employeeController.listOrders);
router.patch('/orders/:id/close', employeeController.closeOrder);

router.get('/appointments', appointmentController.listAll);
router.get('/appointments/availability', appointmentController.availability);
router.post('/appointments/:id/options', appointmentController.propose);
router.patch('/appointments/:id/status', appointmentController.updateStatus);

export default router;
