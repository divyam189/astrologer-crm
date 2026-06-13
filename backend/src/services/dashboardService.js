import prisma from '../config/database.js';
import { AppError } from '../utils/asyncHandler.js';
import { startOfDay, endOfDay, startOfMonth, endOfMonth, getMonthsAgo } from '../utils/dateHelpers.js';

export const getDashboardStats = async (userId, role) => {
  const today = new Date();
  const todayStart = startOfDay(today);
  const todayEnd = endOfDay(today);
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);

  const astrologerFilter = role === 'ASTROLOGER' ? { astrologerId: userId } : {};

  const [
    totalClients,
    todayConsultations,
    upcomingAppointments,
    completedSessions,
    pendingSessions,
    monthlyRevenue,
    totalRevenue,
    monthlyTrends,
    revenueTrends,
  ] = await Promise.all([
    prisma.client.count(),
    prisma.appointment.count({
      where: {
        ...astrologerFilter,
        date: { gte: todayStart, lte: todayEnd },
        status: { in: ['SCHEDULED', 'COMPLETED'] },
      },
    }),
    prisma.appointment.count({
      where: {
        ...astrologerFilter,
        date: { gte: todayStart },
        status: 'SCHEDULED',
      },
    }),
    prisma.appointment.count({
      where: { ...astrologerFilter, status: 'COMPLETED' },
    }),
    prisma.appointment.count({
      where: { ...astrologerFilter, status: 'SCHEDULED' },
    }),
    prisma.appointment.aggregate({
      where: {
        ...astrologerFilter,
        status: 'COMPLETED',
        date: { gte: monthStart, lte: monthEnd },
      },
      _sum: { fee: true },
    }),
    prisma.appointment.aggregate({
      where: { ...astrologerFilter, status: 'COMPLETED' },
      _sum: { fee: true },
    }),
    getMonthlyConsultationTrends(astrologerFilter),
    getRevenueTrends(astrologerFilter),
  ]);

  return {
    totalClients,
    todayConsultations,
    upcomingAppointments,
    completedSessions,
    pendingSessions,
    monthlyRevenue: monthlyRevenue._sum.fee || 0,
    totalRevenue: totalRevenue._sum.fee || 0,
    monthlyTrends,
    revenueTrends,
  };
};

async function getMonthlyConsultationTrends(astrologerFilter) {
  const sixMonthsAgo = getMonthsAgo(5);
  const appointments = await prisma.appointment.findMany({
    where: {
      ...astrologerFilter,
      date: { gte: startOfMonth(sixMonthsAgo) },
      status: { in: ['COMPLETED', 'SCHEDULED'] },
    },
    select: { date: true },
  });

  const trends = {};
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    trends[key] = 0;
  }

  appointments.forEach((apt) => {
    const d = new Date(apt.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (trends[key] !== undefined) trends[key]++;
  });

  return Object.entries(trends).map(([month, count]) => ({ month, count }));
}

async function getRevenueTrends(astrologerFilter) {
  const sixMonthsAgo = getMonthsAgo(5);
  const appointments = await prisma.appointment.findMany({
    where: {
      ...astrologerFilter,
      date: { gte: startOfMonth(sixMonthsAgo) },
      status: 'COMPLETED',
    },
    select: { date: true, fee: true },
  });

  const trends = {};
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    trends[key] = 0;
  }

  appointments.forEach((apt) => {
    const d = new Date(apt.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (trends[key] !== undefined) trends[key] += apt.fee;
  });

  return Object.entries(trends).map(([month, revenue]) => ({ month, revenue }));
}
