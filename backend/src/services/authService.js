import bcrypt from 'bcrypt';
import prisma from '../config/database.js';
import { generateToken, generateResetToken } from '../utils/jwt.js';
import { AppError } from '../utils/asyncHandler.js';

const userSelect = {
  id: true,
  email: true,
  fullName: true,
  phone: true,
  role: true,
  createdAt: true,
};

export const register = async ({ email, password, fullName, phone, role }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new AppError('Email already registered', 400);

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      fullName,
      phone,
      role: role || 'ASTROLOGER',
    },
    select: userSelect,
  });

  const token = generateToken(user.id, user.role);
  return { user, token };
};

export const login = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) throw new AppError('Invalid credentials', 401);

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new AppError('Invalid credentials', 401);

  const token = generateToken(user.id, user.role);
  const { password: _, ...userWithoutPassword } = user;
  return { user: userWithoutPassword, token };
};

export const forgotPassword = async (email) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return { message: 'If the email exists, a reset link has been sent' };
  }

  const { token, expires } = generateResetToken();
  await prisma.user.update({
    where: { id: user.id },
    data: { resetToken: token, resetExpires: expires },
  });

  return {
    message: 'If the email exists, a reset link has been sent',
    resetToken: token,
  };
};

export const resetPassword = async (token, newPassword) => {
  const user = await prisma.user.findFirst({
    where: {
      resetToken: token,
      resetExpires: { gt: new Date() },
    },
  });

  if (!user) throw new AppError('Invalid or expired reset token', 400);

  const hashedPassword = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashedPassword,
      resetToken: null,
      resetExpires: null,
    },
  });

  return { message: 'Password reset successful' };
};

export const getProfile = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: userSelect,
  });
  if (!user) throw new AppError('User not found', 404);
  return user;
};

export const getAstrologers = async () => {
  return prisma.user.findMany({
    where: { role: 'ASTROLOGER', isActive: true },
    select: userSelect,
    orderBy: { fullName: 'asc' },
  });
};
