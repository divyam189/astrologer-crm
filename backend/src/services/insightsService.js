import prisma from '../config/database.js';
import { getMonthsAgo, startOfMonth } from '../utils/dateHelpers.js';

export const getSmartInsights = async () => {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

  const [
    overdueFollowUps,
    inactiveClients,
    topConsultationTypes,
    astrologerPerformance,
    retentionStats,
    revenueForecast,
  ] = await Promise.all([
    prisma.consultation.findMany({
      where: { followUpDate: { lt: now, gte: thirtyDaysAgo } },
      include: { client: { select: { fullName: true, phone: true } } },
      take: 10,
    }),
    prisma.client.findMany({
      where: {
        updatedAt: { lt: sixtyDaysAgo },
        appointments: { none: { date: { gte: sixtyDaysAgo } } },
      },
      take: 10,
      select: { id: true, fullName: true, phone: true, updatedAt: true },
    }),
    prisma.appointment.groupBy({
      by: ['consultationType'],
      _count: true,
      _sum: { fee: true },
      where: { status: 'COMPLETED' },
    }),
    prisma.user.findMany({
      where: { role: 'ASTROLOGER', isActive: true },
      select: {
        id: true, fullName: true,
        _count: { select: { appointments: true, consultations: true } },
      },
    }),
    getRetentionStats(),
    getRevenueForecast(),
  ]);

  return {
    overdueFollowUps,
    inactiveClients,
    topConsultationTypes: topConsultationTypes.map((t) => ({
      type: t.consultationType,
      count: t._count,
      revenue: t._sum.fee || 0,
    })),
    astrologerPerformance,
    retentionStats,
    revenueForecast,
  };
};

async function getRetentionStats() {
  const totalClients = await prisma.client.count();
  const repeatClients = await prisma.client.count({
    where: { appointments: { some: {} }, consultations: { some: {} } },
  });
  const oneTimeClients = totalClients - repeatClients;
  return {
    totalClients,
    repeatClients,
    oneTimeClients,
    retentionRate: totalClients ? Math.round((repeatClients / totalClients) * 100) : 0,
  };
}

async function getRevenueForecast() {
  const sixMonthsAgo = getMonthsAgo(5);
  const payments = await prisma.payment.findMany({
    where: { createdAt: { gte: startOfMonth(sixMonthsAgo) }, status: { in: ['PAID', 'PARTIAL'] } },
    select: { paidAmount: true, createdAt: true },
  });

  const monthly = {};
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    monthly[`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`] = 0;
  }
  payments.forEach((p) => {
    const d = new Date(p.createdAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (monthly[key] !== undefined) monthly[key] += p.paidAmount;
  });

  const values = Object.values(monthly);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const trend = values.length >= 2 ? values[values.length - 1] - values[values.length - 2] : 0;

  return {
    monthlyHistory: Object.entries(monthly).map(([month, revenue]) => ({ month, revenue })),
    forecastNextMonth: Math.round(avg + trend),
    averageMonthly: Math.round(avg),
  };
}

export const getAstrologerPerformance = async () => {
  const astrologers = await prisma.user.findMany({
    where: { role: 'ASTROLOGER' },
    select: {
      id: true, fullName: true,
      appointments: {
        where: { status: 'COMPLETED' },
        select: { fee: true, consultation: { select: { rating: true } } },
      },
      _count: { select: { consultations: true } },
    },
  });

  return astrologers.map((a) => {
    const revenue = a.appointments.reduce((s, apt) => s + apt.fee, 0);
    const ratings = a.appointments.filter((apt) => apt.consultation?.rating).map((apt) => apt.consultation.rating);
    const avgRating = ratings.length ? (ratings.reduce((s, r) => s + r, 0) / ratings.length).toFixed(1) : null;
    return {
      id: a.id,
      fullName: a.fullName,
      completedSessions: a.appointments.length,
      consultations: a._count.consultations,
      revenue,
      avgRating,
    };
  });
};
