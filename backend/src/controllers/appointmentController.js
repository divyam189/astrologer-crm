import { body } from 'express-validator';
import * as appointmentService from '../services/appointmentService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const appointmentValidation = [
  body('clientId').notEmpty().withMessage('Client is required'),
  body('astrologerId').notEmpty().withMessage('Astrologer is required'),
  body('date').notEmpty().withMessage('Date is required'),
  body('time').notEmpty().withMessage('Time is required'),
];

export const getAppointments = asyncHandler(async (req, res) => {
  const result = await appointmentService.getAppointments({
    ...req.query,
    userId: req.user.id,
    role: req.user.role,
  });
  res.json({ success: true, data: result });
});

export const getCalendarAppointments = asyncHandler(async (req, res) => {
  const { month, year } = req.query;
  const appointments = await appointmentService.getCalendarAppointments({
    month: parseInt(month) || new Date().getMonth() + 1,
    year: parseInt(year) || new Date().getFullYear(),
    userId: req.user.id,
    role: req.user.role,
  });
  res.json({ success: true, data: appointments });
});

export const getAppointmentById = asyncHandler(async (req, res) => {
  const appointment = await appointmentService.getAppointmentById(req.params.id);
  res.json({ success: true, data: appointment });
});

export const createAppointment = asyncHandler(async (req, res) => {
  const appointment = await appointmentService.createAppointment(req.body);
  res.status(201).json({ success: true, data: appointment });
});

export const updateAppointment = asyncHandler(async (req, res) => {
  const appointment = await appointmentService.updateAppointment(req.params.id, req.body);
  res.json({ success: true, data: appointment });
});

export const rescheduleAppointment = asyncHandler(async (req, res) => {
  const appointment = await appointmentService.rescheduleAppointment(req.params.id, req.body);
  res.json({ success: true, data: appointment });
});

export const updateStatus = asyncHandler(async (req, res) => {
  const appointment = await appointmentService.updateAppointmentStatus(req.params.id, req.body.status);
  res.json({ success: true, data: appointment });
});

export const deleteAppointment = asyncHandler(async (req, res) => {
  const result = await appointmentService.deleteAppointment(req.params.id);
  res.json({ success: true, data: result });
});
