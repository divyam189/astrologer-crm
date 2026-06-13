import { Router } from 'express';
import * as appointmentController from '../controllers/appointmentController.js';
import { validate } from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.get('/', appointmentController.getAppointments);
router.get('/calendar', appointmentController.getCalendarAppointments);
router.get('/:id', appointmentController.getAppointmentById);
router.post('/', appointmentController.appointmentValidation, validate, appointmentController.createAppointment);
router.put('/:id', appointmentController.updateAppointment);
router.patch('/:id/reschedule', appointmentController.rescheduleAppointment);
router.patch('/:id/status', appointmentController.updateStatus);
router.delete('/:id', appointmentController.deleteAppointment);

export default router;
