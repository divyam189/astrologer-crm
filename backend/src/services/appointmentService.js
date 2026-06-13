import prisma from '../config/database.js';
import { AppError } from '../utils/asyncHandler.js';
import { startOfDay, endOfDay } from '../utils/dateHelpers.js';
import * as notificationService from './notificationService.js';

export const getAppointments = async ({
  search,
  status,
  astrologerId,
  clientId,
  date,
  page = 1,
  limit = 10,
  userId,
  role,
}) => {
  const where = {};

  if (role === 'ASTROLOGER') where.astrologerId = userId;
  if (astrologerId) where.astrologerId = astrologerId;
  if (clientId) where.clientId = clientId;
  if (status) where.status = status;
  if (date) {
    where.date = { gte: startOfDay(new Date(date)), lte: endOfDay(new Date(date)) };
  }
  if (search) {
    where.client = {
      OR: [
        { fullName: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
      ],
    };
  }

  const skip = (page - 1) * limit;

  const [appointments, total] = await Promise.all([
    prisma.appointment.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ date: 'asc' }, { time: 'asc' }],
      include: {
        client: { select: { id: true, fullName: true, phone: true, email: true } },
        astrologer: { select: { id: true, fullName: true } },
      },
    }),
    prisma.appointment.count({ where }),
  ]);

  return {
    appointments,
    pagination: { total, page, limit, pages: Math.ceil(total / limit) },
  };
};

export const getCalendarAppointments = async ({ month, year, userId, role }) => {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59);

  const where = {
    date: { gte: start, lte: end },
  };
  if (role === 'ASTROLOGER') where.astrologerId = userId;

  return prisma.appointment.findMany({
    where,
    include: {
      client: { select: { id: true, fullName: true } },
      astrologer: { select: { id: true, fullName: true } },
    },
    orderBy: [{ date: 'asc' }, { time: 'asc' }],
  });
};

export const getAppointmentById = async (id) => {
  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: {
      client: true,
      astrologer: { select: { id: true, fullName: true, email: true } },
      consultation: true,
    },
  });
  if (!appointment) throw new AppError('Appointment not found', 404);
  return appointment;
};

export const createAppointment = async (data) => {
  const appointment = await prisma.appointment.create({
    data,
    include: {
      client: { select: { id: true, fullName: true } },
      astrologer: { select: { id: true, fullName: true } },
    },
  });

  await notificationService.createNotification({
    userId: data.astrologerId,
    title: 'New Appointment Scheduled',
    message: `Appointment with ${appointment.client.fullName} on ${new Date(data.date).toLocaleDateString()} at ${data.time}`,
    type: 'APPOINTMENT_REMINDER',
    link: `/appointments/${appointment.id}`,
  });

  return appointment;
};

export const updateAppointment = async (id, data) => {
  const existing = await prisma.appointment.findUnique({ where: { id } });
  if (!existing) throw new AppError('Appointment not found', 404);
  return prisma.appointment.update({
    where: { id },
    data,
    include: {
      client: { select: { id: true, fullName: true } },
      astrologer: { select: { id: true, fullName: true } },
    },
  });
};

export const rescheduleAppointment = async (id, { date, time }) => {
  const existing = await prisma.appointment.findUnique({ where: { id } });
  if (!existing) throw new AppError('Appointment not found', 404);

  return prisma.appointment.update({
    where: { id },
    data: { date: new Date(date), time, status: 'RESCHEDULED' },
    include: {
      client: { select: { id: true, fullName: true } },
      astrologer: { select: { id: true, fullName: true } },
    },
  });
};

export const updateAppointmentStatus = async (id, status) => {
  const existing = await prisma.appointment.findUnique({ where: { id } });
  if (!existing) throw new AppError('Appointment not found', 404);
  return prisma.appointment.update({
    where: { id },
    data: { status },
    include: {
      client: { select: { id: true, fullName: true } },
      astrologer: { select: { id: true, fullName: true } },
    },
  });
};

export const deleteAppointment = async (id) => {
  const existing = await prisma.appointment.findUnique({ where: { id } });
  if (!existing) throw new AppError('Appointment not found', 404);
  await prisma.appointment.delete({ where: { id } });
  return { message: 'Appointment deleted successfully' };
};
