import bcrypt from 'bcrypt';
import prisma from '../config/database.js';
import { AppError } from '../utils/asyncHandler.js';
import { generateToken } from '../utils/jwt.js';

export const portalLogin = async ({ email, password }) => {
  const portalUser = await prisma.clientPortalUser.findUnique({
    where: { email },
    include: { client: true },
  });
  if (!portalUser || !portalUser.isActive) throw new AppError('Invalid credentials', 401);

  const valid = await bcrypt.compare(password, portalUser.password);
  if (!valid) throw new AppError('Invalid credentials', 401);

  const token = generateToken(portalUser.id, 'CLIENT');
  return {
    token,
    client: portalUser.client,
    portalUser: { id: portalUser.id, email: portalUser.email },
  };
};

export const createPortalAccount = async ({ clientId, email, password }) => {
  const existing = await prisma.clientPortalUser.findUnique({ where: { email } });
  if (existing) throw new AppError('Email already registered', 400);

  const hashed = await bcrypt.hash(password, 12);
  return prisma.clientPortalUser.create({
    data: { clientId, email, password: hashed },
    select: { id: true, email: true, clientId: true },
  });
};

export const getPortalDashboard = async (clientId) => {
  const [client, appointments, consultations, remedies, payments] = await Promise.all([
    prisma.client.findUnique({ where: { id: clientId } }),
    prisma.appointment.findMany({
      where: { clientId, date: { gte: new Date() } },
      orderBy: { date: 'asc' },
      take: 5,
      include: { astrologer: { select: { fullName: true } } },
    }),
    prisma.consultation.findMany({
      where: { clientId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { astrologer: { select: { fullName: true } } },
    }),
    prisma.remedyTracker.findMany({ where: { clientId, status: 'ACTIVE' } }),
    prisma.payment.findMany({ where: { clientId, status: 'PENDING' } }),
  ]);

  return { client, upcomingAppointments: appointments, consultations, activeRemedies: remedies, pendingPayments: payments };
};
