import prisma from '../config/database.js';
import { AppError } from '../utils/asyncHandler.js';
import * as notificationService from './notificationService.js';

export const getConsultations = async ({
  search,
  clientId,
  astrologerId,
  page = 1,
  limit = 10,
  userId,
  role,
}) => {
  const where = {};

  if (role === 'ASTROLOGER') where.astrologerId = userId;
  if (astrologerId) where.astrologerId = astrologerId;
  if (clientId) where.clientId = clientId;
  if (search) {
    where.OR = [
      { consultationNotes: { contains: search, mode: 'insensitive' } },
      { problemsDiscussed: { contains: search, mode: 'insensitive' } },
      { client: { fullName: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const skip = (page - 1) * limit;

  const [consultations, total] = await Promise.all([
    prisma.consultation.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        client: { select: { id: true, fullName: true, phone: true } },
        astrologer: { select: { id: true, fullName: true } },
        appointment: { select: { id: true, date: true, consultationType: true } },
      },
    }),
    prisma.consultation.count({ where }),
  ]);

  return {
    consultations,
    pagination: { total, page, limit, pages: Math.ceil(total / limit) },
  };
};

export const getConsultationById = async (id) => {
  const consultation = await prisma.consultation.findUnique({
    where: { id },
    include: {
      client: true,
      astrologer: { select: { id: true, fullName: true, email: true } },
      appointment: true,
    },
  });
  if (!consultation) throw new AppError('Consultation not found', 404);
  return consultation;
};

export const getClientConsultationHistory = async (clientId) => {
  return prisma.consultation.findMany({
    where: { clientId },
    orderBy: { createdAt: 'desc' },
    include: {
      astrologer: { select: { id: true, fullName: true } },
      appointment: { select: { id: true, date: true, consultationType: true } },
    },
  });
};

export const createConsultation = async (data) => {
  const consultation = await prisma.consultation.create({
    data,
    include: {
      client: { select: { id: true, fullName: true } },
      astrologer: { select: { id: true, fullName: true } },
    },
  });

  if (data.appointmentId) {
    await prisma.appointment.update({
      where: { id: data.appointmentId },
      data: { status: 'COMPLETED' },
    });
  }

  if (data.followUpDate) {
    await notificationService.createNotification({
      userId: data.astrologerId,
      title: 'Follow-up Reminder',
      message: `Follow-up scheduled for ${consultation.client.fullName} on ${new Date(data.followUpDate).toLocaleDateString()}`,
      type: 'FOLLOW_UP_REMINDER',
      link: `/consultations/${consultation.id}`,
    });
  }

  return consultation;
};

export const updateConsultation = async (id, data) => {
  const existing = await prisma.consultation.findUnique({ where: { id } });
  if (!existing) throw new AppError('Consultation not found', 404);
  return prisma.consultation.update({
    where: { id },
    data,
    include: {
      client: { select: { id: true, fullName: true } },
      astrologer: { select: { id: true, fullName: true } },
    },
  });
};

export const deleteConsultation = async (id) => {
  const existing = await prisma.consultation.findUnique({ where: { id } });
  if (!existing) throw new AppError('Consultation not found', 404);
  await prisma.consultation.delete({ where: { id } });
  return { message: 'Consultation deleted successfully' };
};
