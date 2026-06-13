import prisma from '../config/database.js';

export const globalSearch = async (query) => {
  if (!query || query.length < 2) return { clients: [], consultations: [], leads: [], payments: [] };

  const [clients, consultations, leads, payments] = await Promise.all([
    prisma.client.findMany({
      where: {
        OR: [
          { fullName: { contains: query, mode: 'insensitive' } },
          { phone: { contains: query } },
          { email: { contains: query, mode: 'insensitive' } },
        ],
      },
      take: 5,
      select: { id: true, fullName: true, phone: true, email: true },
    }),
    prisma.consultation.findMany({
      where: {
        OR: [
          { problemsDiscussed: { contains: query, mode: 'insensitive' } },
          { consultationNotes: { contains: query, mode: 'insensitive' } },
          { remediesSuggested: { contains: query, mode: 'insensitive' } },
        ],
      },
      take: 5,
      include: { client: { select: { fullName: true } } },
    }),
    prisma.lead.findMany({
      where: {
        OR: [
          { fullName: { contains: query, mode: 'insensitive' } },
          { phone: { contains: query } },
        ],
      },
      take: 5,
    }),
    prisma.payment.findMany({
      where: { invoiceNumber: { contains: query, mode: 'insensitive' } },
      take: 5,
      include: { client: { select: { fullName: true } } },
    }),
  ]);

  return { clients, consultations, leads, payments };
};
