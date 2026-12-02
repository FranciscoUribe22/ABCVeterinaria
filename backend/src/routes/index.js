import { Router } from 'express';
import authRoutes from './authRoutes.js';
import adminRoutes from './adminRoutes.js';
import employeeRoutes from './employeeRoutes.js';
import catalogRoutes from './catalogRoutes.js';
import invoiceRoutes from './invoiceRoutes.js';
import appointmentRoutes from './appointmentRoutes.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'abcveterinaria-api',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/employee', employeeRoutes);
router.use('/catalog', catalogRoutes);
router.use('/invoices', invoiceRoutes);
router.use('/appointments', appointmentRoutes);

export default router;
