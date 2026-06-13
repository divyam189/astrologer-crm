export const API_URL = import.meta.env.VITE_API_URL || '/api';

export const ROLES = {
  ADMIN: 'ADMIN',
  ASTROLOGER: 'ASTROLOGER',
};

export const GENDERS = ['MALE', 'FEMALE', 'OTHER'];

export const MARITAL_STATUSES = ['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED'];

export const APPOINTMENT_STATUSES = ['SCHEDULED', 'COMPLETED', 'CANCELLED', 'RESCHEDULED'];

export const CONSULTATION_TYPES = [
  'HOROSCOPE',
  'KUNDLI',
  'MATCHMAKING',
  'CAREER',
  'HEALTH',
  'FINANCE',
  'GENERAL',
];

export const STATUS_COLORS = {
  SCHEDULED: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  COMPLETED: 'bg-green-500/10 text-green-400 border-green-500/20',
  CANCELLED: 'bg-red-500/10 text-red-400 border-red-500/20',
  RESCHEDULED: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
};

export const formatLabel = (str) =>
  str?.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) || '';

export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount || 0);

export const formatDate = (date) => {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const formatDateTime = (date) => {
  if (!date) return '—';
  return new Date(date).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};
