import bcrypt from 'bcrypt';
import prisma from '../config/database.js';
import { AppError } from '../utils/asyncHandler.js';
import { logActivity } from '../utils/helpers.js';

export const updateSettings = async (userId, { theme, language }) => {
  return prisma.user.update({
    where: { id: userId },
    data: { ...(theme && { theme }), ...(language && { language }) },
    select: { id: true, theme: true, language: true, twoFactorEnabled: true },
  });
};

export const enable2FA = async (userId) => {
  const secret = Math.random().toString(36).substring(2, 10).toUpperCase();
  await prisma.user.update({
    where: { id: userId },
    data: { twoFactorEnabled: true, twoFactorSecret: secret },
  });
  return { secret, message: '2FA enabled. Save this backup code securely.' };
};

export const disable2FA = async (userId, password) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new AppError('Invalid password', 401);
  await prisma.user.update({
    where: { id: userId },
    data: { twoFactorEnabled: false, twoFactorSecret: null },
  });
  await logActivity(userId, 'DISABLE_2FA', 'User', userId);
  return { message: '2FA disabled' };
};

export const verify2FA = async (userId, code) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user.twoFactorEnabled) return { verified: true };
  if (user.twoFactorSecret === code) return { verified: true };
  throw new AppError('Invalid 2FA code', 401);
};

export const getSettings = async (userId) => {
  return prisma.user.findUnique({
    where: { id: userId },
    select: { theme: true, language: true, twoFactorEnabled: true, fullName: true, email: true },
  });
};
