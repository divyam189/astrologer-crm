import prisma from '../config/database.js';
import { AppError } from '../utils/asyncHandler.js';
import { logActivity } from '../utils/helpers.js';
import { startOfDay, endOfDay } from '../utils/dateHelpers.js';

// Gemstones
export const getGemstones = async () => prisma.gemstone.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } });

export const createGemstone = async (data, userId) => {
  const g = await prisma.gemstone.create({ data });
  await logActivity(userId, 'CREATE', 'Gemstone', g.id);
  return g;
};

export const sellGemstone = async ({ gemstoneId, clientId, quantity = 1 }, userId) => {
  const gemstone = await prisma.gemstone.findUnique({ where: { id: gemstoneId } });
  if (!gemstone || gemstone.stock < quantity) throw new AppError('Insufficient stock', 400);
  const sale = await prisma.$transaction([
    prisma.gemstone.update({ where: { id: gemstoneId }, data: { stock: { decrement: quantity } } }),
    prisma.gemstoneSale.create({
      data: { gemstoneId, clientId, quantity, price: gemstone.price * quantity },
      include: { gemstone: true, client: { select: { fullName: true } } },
    }),
  ]);
  await logActivity(userId, 'SELL', 'Gemstone', gemstoneId);
  return sale[1];
};

// Remedy Tracker
export const getRemedies = async ({ clientId, status }) => {
  const where = {};
  if (clientId) where.clientId = clientId;
  if (status) where.status = status;
  return prisma.remedyTracker.findMany({
    where, orderBy: { createdAt: 'desc' },
    include: { client: { select: { fullName: true } } },
  });
};

export const createRemedy = async (data, userId) => {
  const remedy = await prisma.remedyTracker.create({
    data: { ...data, dueDate: data.dueDate ? new Date(data.dueDate) : null },
    include: { client: { select: { fullName: true } } },
  });
  await logActivity(userId, 'CREATE', 'RemedyTracker', remedy.id);
  return remedy;
};

export const updateRemedy = async (id, data, userId) => {
  if (data.status === 'COMPLETED') data.completedAt = new Date();
  const remedy = await prisma.remedyTracker.update({ where: { id }, data });
  await logActivity(userId, 'UPDATE', 'RemedyTracker', id);
  return remedy;
};

// Availability
export const getAvailability = async (userId) => {
  const [slots, blocked] = await Promise.all([
    prisma.astrologerAvailability.findMany({ where: { userId }, orderBy: { dayOfWeek: 'asc' } }),
    prisma.blockedDate.findMany({ where: { userId, date: { gte: new Date() } }, orderBy: { date: 'asc' } }),
  ]);
  return { slots, blocked };
};

export const setAvailability = async (userId, slots) => {
  await prisma.astrologerAvailability.deleteMany({ where: { userId } });
  if (slots?.length) {
    await prisma.astrologerAvailability.createMany({
      data: slots.map((s) => ({ ...s, userId })),
    });
  }
  return getAvailability(userId);
};

export const blockDate = async (userId, { date, reason }) => {
  return prisma.blockedDate.create({ data: { userId, date: new Date(date), reason } });
};

export const getAvailableSlots = async (astrologerId, date) => {
  const d = new Date(date);
  const dayOfWeek = d.getDay();
  const slots = await prisma.astrologerAvailability.findMany({
    where: { userId: astrologerId, dayOfWeek, isActive: true },
  });
  const blocked = await prisma.blockedDate.findFirst({
    where: { userId: astrologerId, date: { gte: startOfDay(d), lte: endOfDay(d) } },
  });
  if (blocked) return [];
  const booked = await prisma.appointment.findMany({
    where: { astrologerId, date: { gte: startOfDay(d), lte: endOfDay(d) }, status: { not: 'CANCELLED' } },
    select: { time: true },
  });
  return { slots, bookedTimes: booked.map((b) => b.time) };
};

// Documents
export const getDocuments = async (clientId) => {
  return prisma.document.findMany({ where: { clientId }, orderBy: { createdAt: 'desc' } });
};

export const createDocument = async (data, userId) => {
  const doc = await prisma.document.create({ data });
  await logActivity(userId, 'UPLOAD', 'Document', doc.id);
  return doc;
};

export const deleteDocument = async (id, userId) => {
  await prisma.document.delete({ where: { id } });
  await logActivity(userId, 'DELETE', 'Document', id);
  return { message: 'Deleted' };
};

// Activity Logs
export const getActivityLogs = async ({ page = 1, limit = 20, entity }) => {
  const where = entity ? { entity } : {};
  const skip = (page - 1) * limit;
  const [logs, total] = await Promise.all([
    prisma.activityLog.findMany({
      where, skip, take: limit, orderBy: { createdAt: 'desc' },
      include: { user: { select: { fullName: true } } },
    }),
    prisma.activityLog.count({ where }),
  ]);
  return { logs, pagination: { total, page, limit, pages: Math.ceil(total / limit) } };
};

export const getClientTimeline = async (clientId) => {
  const [appointments, consultations, payments, remedies, documents] = await Promise.all([
    prisma.appointment.findMany({ where: { clientId }, orderBy: { createdAt: 'desc' }, take: 10 }),
    prisma.consultation.findMany({ where: { clientId }, orderBy: { createdAt: 'desc' }, take: 10 }),
    prisma.payment.findMany({ where: { clientId }, orderBy: { createdAt: 'desc' }, take: 10 }),
    prisma.remedyTracker.findMany({ where: { clientId }, orderBy: { createdAt: 'desc' }, take: 10 }),
    prisma.document.findMany({ where: { clientId }, orderBy: { createdAt: 'desc' }, take: 10 }),
  ]);

  const timeline = [
    ...appointments.map((a) => ({ type: 'appointment', date: a.createdAt, title: `Appointment ${a.status}`, data: a })),
    ...consultations.map((c) => ({ type: 'consultation', date: c.createdAt, title: 'Consultation recorded', data: c })),
    ...payments.map((p) => ({ type: 'payment', date: p.createdAt, title: `Invoice ${p.invoiceNumber}`, data: p })),
    ...remedies.map((r) => ({ type: 'remedy', date: r.createdAt, title: r.title, data: r })),
    ...documents.map((d) => ({ type: 'document', date: d.createdAt, title: `Uploaded ${d.fileName}`, data: d })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  return timeline;
};

export const exportAllData = async () => {
  const [clients, appointments, consultations, payments] = await Promise.all([
    prisma.client.findMany(),
    prisma.appointment.findMany({ include: { client: { select: { fullName: true } } } }),
    prisma.consultation.findMany({ include: { client: { select: { fullName: true } } } }),
    prisma.payment.findMany({ include: { client: { select: { fullName: true } } } }),
  ]);
  return { clients, appointments, consultations, payments, exportedAt: new Date().toISOString() };
};

export const deleteClientData = async (clientId, userId) => {
  await prisma.client.delete({ where: { id: clientId } });
  await logActivity(userId, 'GDPR_DELETE', 'Client', clientId);
  return { message: 'Client data permanently deleted' };
};
