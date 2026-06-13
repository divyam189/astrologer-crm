import { Router } from 'express';
import authRoutes from './authRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import clientRoutes from './clientRoutes.js';
import appointmentRoutes from './appointmentRoutes.js';
import consultationRoutes from './consultationRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import aiRoutes from './aiRoutes.js';
import reportRoutes from './reportRoutes.js';
import extendedRoutes from './extendedRoutes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/clients', clientRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/consultations', consultationRoutes);
router.use('/notifications', notificationRoutes);
router.use('/ai', aiRoutes);
router.use('/reports', reportRoutes);
router.use('/', extendedRoutes);

router.get('/health', (req, res) => {
  res.json({ success: true, message: 'Pandit Ji Consultancy API is running' });
});

export default router;
