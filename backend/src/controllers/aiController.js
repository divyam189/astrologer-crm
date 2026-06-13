import * as aiService from '../services/aiService.js';
import * as consultationService from '../services/consultationService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const generateSummary = asyncHandler(async (req, res) => {
  const consultation = await consultationService.getConsultationById(req.params.id);
  const result = await aiService.generateConsultationSummary({
    clientName: consultation.client.fullName,
    consultationNotes: consultation.consultationNotes,
    problemsDiscussed: consultation.problemsDiscussed,
    remediesSuggested: consultation.remediesSuggested,
    consultationType: consultation.appointment?.consultationType,
  });

  await consultationService.updateConsultation(req.params.id, { aiSummary: result.summary });
  res.json({ success: true, data: result });
});

export const suggestRemedies = asyncHandler(async (req, res) => {
  const result = await aiService.suggestRemedies(req.body);
  res.json({ success: true, data: result });
});

export const generateFollowUp = asyncHandler(async (req, res) => {
  const result = await aiService.generateFollowUpNotes(req.body);
  res.json({ success: true, data: result });
});

export const suggestGemstones = asyncHandler(async (req, res) => {
  const result = await aiService.suggestGemstones(req.body);
  res.json({ success: true, data: result });
});
