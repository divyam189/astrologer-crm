import { Router } from 'express';
import * as reportController from '../controllers/reportController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.get('/clients', reportController.getClientReport);
router.get('/appointments', reportController.getAppointmentReport);
router.get('/consultations', reportController.getConsultationReport);

export default router;
