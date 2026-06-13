import { Router } from 'express';
import * as consultationController from '../controllers/consultationController.js';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.get('/', consultationController.getConsultations);
router.get('/client/:clientId/history', consultationController.getClientHistory);
router.get('/:id', consultationController.getConsultationById);
router.post('/', consultationController.consultationValidation, validate, consultationController.createConsultation);
router.put('/:id', consultationController.updateConsultation);
router.delete('/:id', consultationController.deleteConsultation);

export default router;
