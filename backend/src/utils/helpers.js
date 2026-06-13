import prisma from '../config/database.js';

export const logActivity = async (userId, action, entity, entityId = null, details = null) => {
  try {
    await prisma.activityLog.create({
      data: { userId, action, entity, entityId, details },
    });
  } catch {}
};

export const generateInvoiceNumber = async () => {
  const count = await prisma.payment.count();
  const year = new Date().getFullYear();
  return `PJC-${year}-${String(count + 1).padStart(5, '0')}`;
};

export const generateReferralCode = (name) => {
  const prefix = name.replace(/\s/g, '').substring(0, 4).toUpperCase();
  return `${prefix}${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
};
