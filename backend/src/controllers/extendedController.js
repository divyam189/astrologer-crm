import { asyncHandler } from '../utils/asyncHandler.js';
import * as billing from '../services/billingService.js';
import * as crm from '../services/crmExtendedService.js';
import * as astro from '../services/astrologyExtendedService.js';
import * as ops from '../services/opsService.js';
import * as messaging from '../services/messagingService.js';
import * as search from '../services/searchService.js';
import * as insights from '../services/insightsService.js';
import * as portal from '../services/clientPortalService.js';
import * as settings from '../services/settingsService.js';

const uid = (req) => req.user.id;

// Billing
export const getPayments = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await billing.getPayments(req.query) });
});
export const createPayment = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await billing.createPayment(req.body, uid(req)) });
});
export const updatePayment = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await billing.updatePayment(req.params.id, req.body, uid(req)) });
});
export const recordPayment = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await billing.recordPayment(req.params.id, req.body, uid(req)) });
});
export const getBillingStats = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await billing.getBillingStats() });
});
export const downloadInvoice = asyncHandler(async (req, res) => {
  const pdf = await billing.generateInvoicePDF(req.params.id);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=invoice-${req.params.id}.pdf`);
  res.send(pdf);
});

// CRM Extended
export const getLeads = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await crm.getLeads(req.query) });
});
export const createLead = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await crm.createLead(req.body, uid(req)) });
});
export const updateLead = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await crm.updateLead(req.params.id, req.body, uid(req)) });
});
export const convertLead = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await crm.convertLead(req.params.id, uid(req)) });
});
export const getPackages = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await crm.getPackages() });
});
export const createPackage = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await crm.createPackage(req.body, uid(req)) });
});
export const assignPackage = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await crm.assignPackage(req.body, uid(req)) });
});
export const getClientPackages = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await crm.getClientPackages(req.params.clientId) });
});
export const getReferrals = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await crm.getReferrals() });
});
export const applyReferral = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await crm.applyReferral(req.body, uid(req)) });
});
export const getBranches = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await crm.getBranches() });
});
export const createBranch = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await crm.createBranch(req.body, uid(req)) });
});

// Astrology
export const getKundli = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await astro.getKundli(req.params.clientId) });
});
export const generateKundli = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await astro.generateKundli(req.params.clientId, uid(req)) });
});
export const updateKundli = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await astro.updateKundli(req.params.clientId, req.body, uid(req)) });
});
export const getDasha = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await astro.getDashaPeriods(req.params.clientId) });
});
export const createDasha = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await astro.createDashaPeriod(req.body, uid(req)) });
});
export const getMuhurats = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await astro.getMuhurats(req.query) });
});
export const createMuhurat = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await astro.createMuhurat(req.body, uid(req)) });
});
export const createMatchmaking = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await astro.createMatchmaking(req.body, uid(req)) });
});
export const getMatchmaking = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await astro.getMatchmakingReports() });
});

// Ops
export const getGemstones = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await ops.getGemstones() });
});
export const createGemstone = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await ops.createGemstone(req.body, uid(req)) });
});
export const sellGemstone = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await ops.sellGemstone(req.body, uid(req)) });
});
export const getRemedies = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await ops.getRemedies(req.query) });
});
export const createRemedy = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await ops.createRemedy(req.body, uid(req)) });
});
export const updateRemedy = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await ops.updateRemedy(req.params.id, req.body, uid(req)) });
});
export const getAvailability = asyncHandler(async (req, res) => {
  const userId = req.query.astrologerId || uid(req);
  res.json({ success: true, data: await ops.getAvailability(userId) });
});
export const setAvailability = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await ops.setAvailability(uid(req), req.body.slots) });
});
export const blockDate = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await ops.blockDate(uid(req), req.body) });
});
export const getAvailableSlots = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await ops.getAvailableSlots(req.params.astrologerId, req.query.date) });
});
export const getDocuments = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await ops.getDocuments(req.params.clientId) });
});
export const uploadDocument = asyncHandler(async (req, res) => {
  const doc = await ops.createDocument({
    clientId: req.params.clientId,
    fileName: req.file.originalname,
    filePath: req.file.path,
    fileType: req.file.mimetype,
    fileSize: req.file.size,
  }, uid(req));
  res.status(201).json({ success: true, data: doc });
});
export const deleteDocument = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await ops.deleteDocument(req.params.id, uid(req)) });
});
export const getActivityLogs = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await ops.getActivityLogs(req.query) });
});
export const getClientTimeline = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await ops.getClientTimeline(req.params.clientId) });
});
export const exportAllData = asyncHandler(async (req, res) => {
  const data = await ops.exportAllData();
  if (req.query.download === 'true') {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=panditji-backup.json');
    return res.send(JSON.stringify(data, null, 2));
  }
  res.json({ success: true, data });
});
export const deleteClientData = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await ops.deleteClientData(req.params.clientId, uid(req)) });
});

// Messaging
export const sendWhatsApp = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await messaging.sendWhatsApp(req.body) });
});
export const sendEmail = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await messaging.sendEmail(req.body) });
});
export const getMessageLogs = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await messaging.getMessageLogs() });
});

// Search & Insights
export const globalSearch = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await search.globalSearch(req.query.q) });
});
export const getInsights = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await insights.getSmartInsights() });
});
export const getAstrologerPerformance = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await insights.getAstrologerPerformance() });
});

// Portal
export const portalLogin = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await portal.portalLogin(req.body) });
});
export const createPortalAccount = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await portal.createPortalAccount(req.body) });
});
export const getPortalDashboard = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await portal.getPortalDashboard(req.params.clientId) });
});

// Settings
export const getSettings = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await settings.getSettings(uid(req)) });
});
export const updateSettings = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await settings.updateSettings(uid(req), req.body) });
});
export const enable2FA = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await settings.enable2FA(uid(req)) });
});
export const disable2FA = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await settings.disable2FA(uid(req), req.body.password) });
});
