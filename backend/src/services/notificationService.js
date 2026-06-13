import prisma from '../config/database.js';
import { AppError } from '../utils/asyncHandler.js';

export const getNotifications = async (userId, { page = 1, limit = 20, unreadOnly = false }) => {
  const where = { userId };
  if (unreadOnly) where.isRead = false;

  const skip = (page - 1) * limit;

  const [notifications, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { userId, isRead: false } }),
  ]);

  return {
    notifications,
    unreadCount,
    pagination: { total, page, limit, pages: Math.ceil(total / limit) },
  };
};

export const createNotification = async (data) => {
  return prisma.notification.create({ data });
};

export const markAsRead = async (id, userId) => {
  const notification = await prisma.notification.findFirst({
    where: { id, userId },
  });
  if (!notification) throw new AppError('Notification not found', 404);
  return prisma.notification.update({
    where: { id },
    data: { isRead: true },
  });
};

export const markAllAsRead = async (userId) => {
  await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
  return { message: 'All notifications marked as read' };
};

export const deleteNotification = async (id, userId) => {
  const notification = await prisma.notification.findFirst({
    where: { id, userId },
  });
  if (!notification) throw new AppError('Notification not found', 404);
  await prisma.notification.delete({ where: { id } });
  return { message: 'Notification deleted' };
};

export const getUpcomingAlerts = async (userId) => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(23, 59, 59, 999);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [upcomingAppointments, followUpReminders] = await Promise.all([
    prisma.appointment.findMany({
      where: {
        astrologerId: userId,
        date: { gte: today, lte: tomorrow },
        status: 'SCHEDULED',
      },
      include: { client: { select: { fullName: true } } },
      take: 5,
    }),
    prisma.consultation.findMany({
      where: {
        astrologerId: userId,
        followUpDate: { gte: today, lte: tomorrow },
      },
      include: { client: { select: { fullName: true } } },
      take: 5,
    }),
  ]);

  return { upcomingAppointments, followUpReminders };
};
