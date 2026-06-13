import { Router } from 'express';
import * as aiController from '../controllers/aiController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.post('/summary/:id', aiController.generateSummary);
router.post('/remedies', aiController.suggestRemedies);
router.post('/follow-up', aiController.generateFollowUp);
router.post('/gemstones', aiController.suggestGemstones);

export default router;
