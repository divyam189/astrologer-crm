import prisma from '../config/database.js';
import { AppError } from '../utils/asyncHandler.js';
import { generateReferralCode } from '../utils/helpers.js';

export const getClients = async ({ search, gender, maritalStatus, page = 1, limit = 10 }) => {
  const where = {};

  if (search) {
    where.OR = [
      { fullName: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }
  if (gender) where.gender = gender;
  if (maritalStatus) where.maritalStatus = maritalStatus;

  const skip = (page - 1) * limit;

  const [clients, total] = await Promise.all([
    prisma.client.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { appointments: true, consultations: true } },
      },
    }),
    prisma.client.count({ where }),
  ]);

  return {
    clients,
    pagination: { total, page, limit, pages: Math.ceil(total / limit) },
  };
};

export const getClientById = async (id) => {
  const client = await prisma.client.findUnique({
    where: { id },
    include: {
      appointments: {
        orderBy: { date: 'desc' },
        take: 5,
        include: { astrologer: { select: { id: true, fullName: true } } },
      },
      consultations: {
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { astrologer: { select: { id: true, fullName: true } } },
      },
    },
  });
  if (!client) throw new AppError('Client not found', 404);
  return client;
};

export const createClient = async (data) => {
  return prisma.client.create({
    data: {
      ...data,
      referralCode: data.referralCode || generateReferralCode(data.fullName),
    },
  });
};

export const updateClient = async (id, data) => {
  const existing = await prisma.client.findUnique({ where: { id } });
  if (!existing) throw new AppError('Client not found', 404);
  return prisma.client.update({ where: { id }, data });
};

export const deleteClient = async (id) => {
  const existing = await prisma.client.findUnique({ where: { id } });
  if (!existing) throw new AppError('Client not found', 404);
  await prisma.client.delete({ where: { id } });
  return { message: 'Client deleted successfully' };
};
