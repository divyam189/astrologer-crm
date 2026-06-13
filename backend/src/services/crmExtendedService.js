import prisma from '../config/database.js';
import { AppError } from '../utils/asyncHandler.js';
import { logActivity, generateReferralCode } from '../utils/helpers.js';

// Leads
export const getLeads = async ({ status, source, page = 1, limit = 10 }) => {
  const where = {};
  if (status) where.status = status;
  if (source) where.source = source;
  const skip = (page - 1) * limit;
  const [leads, total] = await Promise.all([
    prisma.lead.findMany({
      where, skip, take: limit, orderBy: { createdAt: 'desc' },
      include: { assignedTo: { select: { fullName: true } } },
    }),
    prisma.lead.count({ where }),
  ]);
  return { leads, pagination: { total, page, limit, pages: Math.ceil(total / limit) } };
};

export const createLead = async (data, userId) => {
  const lead = await prisma.lead.create({ data });
  await logActivity(userId, 'CREATE', 'Lead', lead.id);
  return lead;
};

export const updateLead = async (id, data, userId) => {
  const lead = await prisma.lead.update({ where: { id }, data });
  await logActivity(userId, 'UPDATE', 'Lead', id);
  return lead;
};

export const convertLead = async (id, userId) => {
  const lead = await prisma.lead.findUnique({ where: { id } });
  if (!lead) throw new AppError('Lead not found', 404);
  if (lead.clientId) throw new AppError('Lead already converted', 400);

  const client = await prisma.client.create({
    data: {
      fullName: lead.fullName,
      phone: lead.phone,
      email: lead.email,
      referralCode: generateReferralCode(lead.fullName),
      notes: lead.notes,
    },
  });

  await prisma.lead.update({
    where: { id },
    data: { status: 'CONVERTED', clientId: client.id },
  });

  await logActivity(userId, 'CONVERT', 'Lead', id, `Client ${client.id}`);
  return client;
};

// Packages
export const getPackages = async () => {
  return prisma.servicePackage.findMany({ where: { isActive: true }, orderBy: { price: 'asc' } });
};

export const createPackage = async (data, userId) => {
  const pkg = await prisma.servicePackage.create({ data });
  await logActivity(userId, 'CREATE', 'ServicePackage', pkg.id);
  return pkg;
};

export const assignPackage = async ({ clientId, packageId }, userId) => {
  const pkg = await prisma.servicePackage.findUnique({ where: { id: packageId } });
  if (!pkg) throw new AppError('Package not found', 404);
  const cp = await prisma.clientPackage.create({
    data: { clientId, packageId, sessionsTotal: pkg.sessions, amountPaid: pkg.price },
    include: { package: true, client: { select: { fullName: true } } },
  });
  await logActivity(userId, 'ASSIGN', 'ClientPackage', cp.id);
  return cp;
};

export const getClientPackages = async (clientId) => {
  return prisma.clientPackage.findMany({
    where: { clientId },
    include: { package: true },
    orderBy: { createdAt: 'desc' },
  });
};

// Referrals
export const getReferrals = async () => {
  const clients = await prisma.client.findMany({
    where: { referredById: { not: null } },
    include: {
      referredBy: { select: { fullName: true, referralCode: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  return clients;
};

export const applyReferral = async ({ clientId, referralCode }, userId) => {
  const referrer = await prisma.client.findUnique({ where: { referralCode } });
  if (!referrer) throw new AppError('Invalid referral code', 400);
  const client = await prisma.client.update({
    where: { id: clientId },
    data: { referredById: referrer.id },
  });
  await logActivity(userId, 'REFERRAL', 'Client', clientId, referralCode);
  return client;
};

// Branches
export const getBranches = async () => prisma.branch.findMany({ where: { isActive: true } });
export const createBranch = async (data, userId) => {
  const branch = await prisma.branch.create({ data });
  await logActivity(userId, 'CREATE', 'Branch', branch.id);
  return branch;
};
