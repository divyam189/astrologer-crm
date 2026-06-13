import { Router } from 'express';
import * as ctrl from '../controllers/extendedController.js';
import { authenticate } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = Router();

// Billing
router.get('/billing/payments', authenticate, ctrl.getPayments);
router.post('/billing/payments', authenticate, ctrl.createPayment);
router.put('/billing/payments/:id', authenticate, ctrl.updatePayment);
router.post('/billing/payments/:id/record', authenticate, ctrl.recordPayment);
router.get('/billing/stats', authenticate, ctrl.getBillingStats);
router.get('/billing/invoice/:id/pdf', authenticate, ctrl.downloadInvoice);

// Leads & CRM
router.get('/leads', authenticate, ctrl.getLeads);
router.post('/leads', authenticate, ctrl.createLead);
router.put('/leads/:id', authenticate, ctrl.updateLead);
router.post('/leads/:id/convert', authenticate, ctrl.convertLead);

router.get('/packages', authenticate, ctrl.getPackages);
router.post('/packages', authenticate, ctrl.createPackage);
router.post('/packages/assign', authenticate, ctrl.assignPackage);
router.get('/packages/client/:clientId', authenticate, ctrl.getClientPackages);

router.get('/referrals', authenticate, ctrl.getReferrals);
router.post('/referrals/apply', authenticate, ctrl.applyReferral);

router.get('/branches', authenticate, ctrl.getBranches);
router.post('/branches', authenticate, ctrl.createBranch);

// Astrology
router.get('/kundli/:clientId', authenticate, ctrl.getKundli);
router.post('/kundli/:clientId/generate', authenticate, ctrl.generateKundli);
router.put('/kundli/:clientId', authenticate, ctrl.updateKundli);
router.get('/dasha/:clientId', authenticate, ctrl.getDasha);
router.post('/dasha', authenticate, ctrl.createDasha);
router.get('/muhurats', authenticate, ctrl.getMuhurats);
router.post('/muhurats', authenticate, ctrl.createMuhurat);
router.get('/matchmaking', authenticate, ctrl.getMatchmaking);
router.post('/matchmaking', authenticate, ctrl.createMatchmaking);

// Gemstones & Remedies
router.get('/gemstones', authenticate, ctrl.getGemstones);
router.post('/gemstones', authenticate, ctrl.createGemstone);
router.post('/gemstones/sell', authenticate, ctrl.sellGemstone);
router.get('/remedies', authenticate, ctrl.getRemedies);
router.post('/remedies', authenticate, ctrl.createRemedy);
router.put('/remedies/:id', authenticate, ctrl.updateRemedy);

// Availability
router.get('/availability', authenticate, ctrl.getAvailability);
router.put('/availability', authenticate, ctrl.setAvailability);
router.post('/availability/block', authenticate, ctrl.blockDate);
router.get('/availability/:astrologerId/slots', authenticate, ctrl.getAvailableSlots);

// Documents & Activity
router.get('/documents/:clientId', authenticate, ctrl.getDocuments);
router.post('/documents/:clientId', authenticate, upload.single('file'), ctrl.uploadDocument);
router.delete('/documents/:id', authenticate, ctrl.deleteDocument);
router.get('/activity', authenticate, ctrl.getActivityLogs);
router.get('/timeline/:clientId', authenticate, ctrl.getClientTimeline);
router.get('/export', authenticate, ctrl.exportAllData);
router.delete('/clients/:clientId/data', authenticate, ctrl.deleteClientData);

// Messaging
router.post('/messaging/whatsapp', authenticate, ctrl.sendWhatsApp);
router.post('/messaging/email', authenticate, ctrl.sendEmail);
router.get('/messaging/logs', authenticate, ctrl.getMessageLogs);

// Search & Insights
router.get('/search', authenticate, ctrl.globalSearch);
router.get('/insights', authenticate, ctrl.getInsights);
router.get('/insights/performance', authenticate, ctrl.getAstrologerPerformance);

// Client Portal (public login)
router.post('/portal/login', ctrl.portalLogin);
router.post('/portal/register', authenticate, ctrl.createPortalAccount);
router.get('/portal/dashboard/:clientId', authenticate, ctrl.getPortalDashboard);

// Settings
router.get('/settings', authenticate, ctrl.getSettings);
router.put('/settings', authenticate, ctrl.updateSettings);
router.post('/settings/2fa/enable', authenticate, ctrl.enable2FA);
router.post('/settings/2fa/disable', authenticate, ctrl.disable2FA);

export default router;
