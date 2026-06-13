import prisma from '../config/database.js';
import PDFDocument from 'pdfkit';

export const generateClientReport = async ({ startDate, endDate }) => {
  const where = {};
  if (startDate && endDate) {
    where.createdAt = {
      gte: new Date(startDate),
      lte: new Date(endDate),
    };
  }

  return prisma.client.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { appointments: true, consultations: true } },
    },
  });
};

export const generateAppointmentReport = async ({ startDate, endDate, status, astrologerId }) => {
  const where = {};
  if (startDate && endDate) {
    where.date = { gte: new Date(startDate), lte: new Date(endDate) };
  }
  if (status) where.status = status;
  if (astrologerId) where.astrologerId = astrologerId;

  return prisma.appointment.findMany({
    where,
    orderBy: { date: 'desc' },
    include: {
      client: { select: { fullName: true, phone: true } },
      astrologer: { select: { fullName: true } },
    },
  });
};

export const generateConsultationReport = async ({ startDate, endDate, astrologerId }) => {
  const where = {};
  if (startDate && endDate) {
    where.createdAt = { gte: new Date(startDate), lte: new Date(endDate) };
  }
  if (astrologerId) where.astrologerId = astrologerId;

  return prisma.consultation.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      client: { select: { fullName: true, phone: true } },
      astrologer: { select: { fullName: true } },
    },
  });
};

export const toCSV = (data, columns) => {
  if (!data.length) return '';

  const header = columns.map((c) => c.label).join(',');
  const rows = data.map((item) =>
    columns
      .map((c) => {
        const value = c.accessor(item);
        const str = value == null ? '' : String(value);
        return `"${str.replace(/"/g, '""')}"`;
      })
      .join(',')
  );

  return [header, ...rows].join('\n');
};

export const toPDF = (title, data, columns) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(20).text('Pandit Ji Consultancy', { align: 'center' });
    doc.fontSize(14).text(title, { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(`Generated: ${new Date().toLocaleString()}`, { align: 'right' });
    doc.moveDown();

    if (!data.length) {
      doc.text('No data available for the selected criteria.');
    } else {
      data.forEach((item, index) => {
        doc.fontSize(11).fillColor('#D97706').text(`Record ${index + 1}`);
        doc.fillColor('#000000');
        columns.forEach((col) => {
          doc.fontSize(9).text(`${col.label}: ${col.accessor(item) || 'N/A'}`);
        });
        doc.moveDown(0.5);
      });
    }

    doc.end();
  });
};
