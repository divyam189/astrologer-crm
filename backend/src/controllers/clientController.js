import { body } from 'express-validator';
import * as clientService from '../services/clientService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const clientValidation = [
  body('fullName').notEmpty().withMessage('Full name is required'),
  body('phone').notEmpty().withMessage('Phone number is required'),
];

export const getClients = asyncHandler(async (req, res) => {
  const result = await clientService.getClients(req.query);
  res.json({ success: true, data: result });
});

export const getClientById = asyncHandler(async (req, res) => {
  const client = await clientService.getClientById(req.params.id);
  res.json({ success: true, data: client });
});

export const createClient = asyncHandler(async (req, res) => {
  const client = await clientService.createClient(req.body);
  res.status(201).json({ success: true, data: client });
});

export const updateClient = asyncHandler(async (req, res) => {
  const client = await clientService.updateClient(req.params.id, req.body);
  res.json({ success: true, data: client });
});

export const deleteClient = asyncHandler(async (req, res) => {
  const result = await clientService.deleteClient(req.params.id);
  res.json({ success: true, data: result });
});
