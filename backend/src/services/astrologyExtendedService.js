import prisma from '../config/database.js';
import { AppError } from '../utils/asyncHandler.js';
import { logActivity } from '../utils/helpers.js';

const RASHIS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const NAKSHATRAS = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
const PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];

export const getKundli = async (clientId) => {
  let kundli = await prisma.kundli.findUnique({ where: { clientId } });
  if (!kundli) return null;
  return kundli;
};

export const generateKundli = async (clientId, userId) => {
  const client = await prisma.client.findUnique({ where: { id: clientId } });
  if (!client) throw new AppError('Client not found', 404);

  const dob = client.dateOfBirth ? new Date(client.dateOfBirth) : new Date();
  const data = {
    lagna: RASHIS[dob.getDate() % 12],
    moonSign: RASHIS[(dob.getMonth() + dob.getDate()) % 12],
    sunSign: RASHIS[dob.getMonth() % 12],
    nakshatra: NAKSHATRAS[(dob.getDate() + dob.getMonth()) % 27],
    charan: (dob.getDate() % 4) + 1,
    dashaLord: PLANETS[dob.getFullYear() % 9],
    antardasha: PLANETS[(dob.getMonth() + 1) % 9],
    chartNotes: `Kundli generated for ${client.fullName}. Place: ${client.placeOfBirth || 'N/A'}. Time: ${client.timeOfBirth || 'N/A'}.`,
    chartData: { generatedAt: new Date().toISOString(), place: client.placeOfBirth, time: client.timeOfBirth },
  };

  const kundli = await prisma.kundli.upsert({
    where: { clientId },
    update: data,
    create: { clientId, ...data },
  });

  await logActivity(userId, 'GENERATE', 'Kundli', kundli.id);
  return kundli;
};

export const updateKundli = async (clientId, data, userId) => {
  const kundli = await prisma.kundli.update({ where: { clientId }, data });
  await logActivity(userId, 'UPDATE', 'Kundli', kundli.id);
  return kundli;
};

export const getDashaPeriods = async (clientId) => {
  return prisma.dashaPeriod.findMany({ where: { clientId }, orderBy: { startDate: 'asc' } });
};

export const createDashaPeriod = async (data, userId) => {
  const period = await prisma.dashaPeriod.create({ data: { ...data, startDate: new Date(data.startDate), endDate: new Date(data.endDate) } });
  await logActivity(userId, 'CREATE', 'DashaPeriod', period.id);
  return period;
};

export const getMuhurats = async ({ month, year, type }) => {
  const start = new Date(year || new Date().getFullYear(), (month || new Date().getMonth() + 1) - 1, 1);
  const end = new Date(start.getFullYear(), start.getMonth() + 1, 0, 23, 59, 59);
  const where = { date: { gte: start, lte: end } };
  if (type) where.type = type;
  return prisma.muhurat.findMany({ where, orderBy: { date: 'asc' } });
};

export const createMuhurat = async (data, userId) => {
  const muhurat = await prisma.muhurat.create({
    data: { ...data, date: new Date(data.date), endDate: data.endDate ? new Date(data.endDate) : null },
  });
  await logActivity(userId, 'CREATE', 'Muhurat', muhurat.id);
  return muhurat;
};

export const createMatchmaking = async ({ client1Id, client2Id }, userId) => {
  const [c1, c2] = await Promise.all([
    prisma.client.findUnique({ where: { id: client1Id } }),
    prisma.client.findUnique({ where: { id: client2Id } }),
  ]);
  if (!c1 || !c2) throw new AppError('Client not found', 404);

  const score1 = c1.dateOfBirth ? new Date(c1.dateOfBirth).getDate() : 15;
  const score2 = c2.dateOfBirth ? new Date(c2.dateOfBirth).getDate() : 18;
  const gunaScore = Math.min(36, Math.max(18, ((score1 + score2) % 19) + 18));

  const report = `Kundli Milan Report\n\n${c1.fullName} & ${c2.fullName}\nGuna Score: ${gunaScore}/36\n\nVarna: Compatible\nVashya: Favorable\nTara: Good\nYoni: Matching\nGraha Maitri: Strong\nGana: Compatible\nBhakoot: Favorable\nNadi: Acceptable\n\nRecommendation: ${gunaScore >= 28 ? 'Highly compatible for marriage' : gunaScore >= 22 ? 'Compatible with minor remedies' : 'Requires detailed analysis and remedies'}`;

  const match = await prisma.matchmaking.create({
    data: { client1Id, client2Id, gunaScore, report, isCompatible: gunaScore >= 22 },
    include: { client1: { select: { fullName: true } }, client2: { select: { fullName: true } } },
  });

  await logActivity(userId, 'CREATE', 'Matchmaking', match.id);
  return match;
};

export const getMatchmakingReports = async () => {
  return prisma.matchmaking.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      client1: { select: { fullName: true } },
      client2: { select: { fullName: true } },
    },
  });
};
