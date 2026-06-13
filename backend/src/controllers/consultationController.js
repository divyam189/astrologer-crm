import { body } from 'express-validator';
import * as consultationService from '../services/consultationService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const consultationValidation = [
  body('clientId').notEmpty().withMessage('Client is required'),
  body('astrologerId').notEmpty().withMessage('Astrologer is required'),
];

export const getConsultations = asyncHandler(async (req, res) => {
  const result = await consultationService.getConsultations({
    ...req.query,
    userId: req.user.id,
    role: req.user.role,
  });
  res.json({ success: true, data: result });
});

export const getConsultationById = asyncHandler(async (req, res) => {
  const consultation = await consultationService.getConsultationById(req.params.id);
  res.json({ success: true, data: consultation });
});

export const getClientHistory = asyncHandler(async (req, res) => {
  const history = await consultationService.getClientConsultationHistory(req.params.clientId);
  res.json({ success: true, data: history });
});

export const createConsultation = asyncHandler(async (req, res) => {
  const consultation = await consultationService.createConsultation(req.body);
  res.status(201).json({ success: true, data: consultation });
});

export const updateConsultation = asyncHandler(async (req, res) => {
  const consultation = await consultationService.updateConsultation(req.params.id, req.body);
  res.json({ success: true, data: consultation });
});

export const deleteConsultation = asyncHandler(async (req, res) => {
  const result = await consultationService.deleteConsultation(req.params.id);
  res.json({ success: true, data: result });
});
