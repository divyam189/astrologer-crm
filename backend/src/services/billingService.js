import prisma from '../config/database.js';
import { AppError } from '../utils/asyncHandler.js';
import { generateInvoiceNumber, logActivity } from '../utils/helpers.js';
import PDFDocument from 'pdfkit';

export const getPayments = async ({ status, clientId, page = 1, limit = 10 }) => {
  const where = {};
  if (status) where.status = status;
  if (clientId) where.clientId = clientId;
  const skip = (page - 1) * limit;
  const [payments, total] = await Promise.all([
    prisma.payment.findMany({
      where, skip, take: limit, orderBy: { createdAt: 'desc' },
      include: { client: { select: { fullName: true, phone: true } } },
    }),
    prisma.payment.count({ where }),
  ]);
  return { payments, pagination: { total, page, limit, pages: Math.ceil(total / limit) } };
};

export const createPayment = async (data, userId) => {
  const invoiceNumber = await generateInvoiceNumber();
  const payment = await prisma.payment.create({
    data: { ...data, invoiceNumber, paidAmount: data.paidAmount || 0 },
    include: { client: { select: { fullName: true } } },
  });
  await logActivity(userId, 'CREATE', 'Payment', payment.id, `Invoice ${invoiceNumber}`);
  return payment;
};

export const updatePayment = async (id, data, userId) => {
  const payment = await prisma.payment.update({ where: { id }, data });
  await logActivity(userId, 'UPDATE', 'Payment', id);
  return payment;
};

export const recordPayment = async (id, { paidAmount, method, status }, userId) => {
  const existing = await prisma.payment.findUnique({ where: { id } });
  if (!existing) throw new AppError('Payment not found', 404);
  const newPaid = (existing.paidAmount || 0) + paidAmount;
  const newStatus = status || (newPaid >= existing.amount ? 'PAID' : newPaid > 0 ? 'PARTIAL' : 'PENDING');
  return updatePayment(id, {
    paidAmount: newPaid,
    method: method || existing.method,
    status: newStatus,
    paidAt: newStatus === 'PAID' ? new Date() : existing.paidAt,
  }, userId);
};

export const getBillingStats = async () => {
  const [pending, paid, totalRevenue, monthlyRevenue] = await Promise.all([
    prisma.payment.aggregate({ where: { status: 'PENDING' }, _sum: { amount: true }, _count: true }),
    prisma.payment.count({ where: { status: 'PAID' } }),
    prisma.payment.aggregate({ where: { status: { in: ['PAID', 'PARTIAL'] } }, _sum: { paidAmount: true } }),
    prisma.payment.aggregate({
      where: {
        status: { in: ['PAID', 'PARTIAL'] },
        createdAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
      },
      _sum: { paidAmount: true },
    }),
  ]);
  return {
    pendingAmount: pending._sum.amount || 0,
    pendingCount: pending._count,
    paidCount: paid,
    totalRevenue: totalRevenue._sum.paidAmount || 0,
    monthlyRevenue: monthlyRevenue._sum.paidAmount || 0,
  };
};

export const generateInvoicePDF = async (id) => {
  const payment = await prisma.payment.findUnique({
    where: { id },
    include: { client: true },
  });
  if (!payment) throw new AppError('Payment not found', 404);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(22).fillColor('#D97706').text('Pandit Ji Consultancy', { align: 'center' });
    doc.fillColor('#000').fontSize(14).text('INVOICE', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(`Invoice #: ${payment.invoiceNumber}`);
    doc.text(`Date: ${new Date(payment.createdAt).toLocaleDateString('en-IN')}`);
    doc.text(`Client: ${payment.client.fullName}`);
    doc.text(`Phone: ${payment.client.phone}`);
    doc.moveDown();
    doc.text(`Amount: ₹${payment.amount}`);
    doc.text(`Paid: ₹${payment.paidAmount}`);
    doc.text(`Status: ${payment.status}`);
    doc.text(`Method: ${payment.method}`);
    doc.end();
  });
};
