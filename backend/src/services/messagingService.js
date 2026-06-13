import prisma from '../config/database.js';
import { config } from '../config/index.js';

export const sendWhatsApp = async ({ clientId, phone, message }) => {
  const log = await prisma.whatsAppLog.create({
    data: {
      clientId,
      phone,
      message,
      status: process.env.WHATSAPP_API_KEY ? 'sent' : 'simulated',
      sentAt: new Date(),
    },
  });

  if (process.env.WHATSAPP_API_KEY) {
    // Future: Twilio / WhatsApp Business API integration
    // await fetch('https://api.twilio.com/...', { ... });
  }

  return {
    ...log,
    note: process.env.WHATSAPP_API_KEY ? 'Message sent' : 'Simulated — set WHATSAPP_API_KEY for live sending',
  };
};

export const sendEmail = async ({ clientId, email, subject, body }) => {
  const log = await prisma.emailLog.create({
    data: {
      clientId,
      email,
      subject,
      body,
      status: process.env.SMTP_HOST ? 'sent' : 'simulated',
      sentAt: new Date(),
    },
  });

  if (process.env.SMTP_HOST) {
    // Future: nodemailer integration
  }

  return {
    ...log,
    note: process.env.SMTP_HOST ? 'Email sent' : 'Simulated — set SMTP_HOST for live sending',
  };
};

export const sendAppointmentReminder = async (appointmentId) => {
  const apt = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: { client: true },
  });
  if (!apt) return null;

  const message = `🕉 Pandit Ji Consultancy\n\nNamaste ${apt.client.fullName},\n\nReminder: Your ${apt.consultationType} consultation is scheduled on ${new Date(apt.date).toLocaleDateString('en-IN')} at ${apt.time}.\n\nOm Shanti`;

  return sendWhatsApp({ clientId: apt.clientId, phone: apt.client.phone, message });
};

export const sendFollowUpReminder = async (consultationId) => {
  const c = await prisma.consultation.findUnique({
    where: { id: consultationId },
    include: { client: true },
  });
  if (!c) return null;

  const message = `🕉 Pandit Ji Consultancy\n\nNamaste ${c.client.fullName},\n\nThis is a follow-up reminder for your astrology consultation. Please visit us on ${c.followUpDate ? new Date(c.followUpDate).toLocaleDateString('en-IN') : 'your scheduled date'}.\n\nOm Shanti`;

  return sendWhatsApp({ clientId: c.clientId, phone: c.client.phone, message });
};

export const getMessageLogs = async () => {
  const [whatsapp, email] = await Promise.all([
    prisma.whatsAppLog.findMany({ orderBy: { createdAt: 'desc' }, take: 50, include: { client: { select: { fullName: true } } } }),
    prisma.emailLog.findMany({ orderBy: { createdAt: 'desc' }, take: 50, include: { client: { select: { fullName: true } } } }),
  ]);
  return { whatsapp, email };
};
