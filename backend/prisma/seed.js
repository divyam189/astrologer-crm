import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@panditji.com' },
    update: {},
    create: {
      email: 'admin@panditji.com',
      password: hashedPassword,
      fullName: 'Admin Pandit',
      phone: '+91 9876543210',
      role: 'ADMIN',
    },
  });

  const astrologerPassword = await bcrypt.hash('astro123', 12);
  const astrologer = await prisma.user.upsert({
    where: { email: 'astro@panditji.com' },
    update: {},
    create: {
      email: 'astro@panditji.com',
      password: astrologerPassword,
      fullName: 'Pandit Rajesh Sharma',
      phone: '+91 9876543211',
      role: 'ASTROLOGER',
    },
  });

  const clients = await Promise.all([
    prisma.client.upsert({
      where: { id: 'seed-client-1' },
      update: {},
      create: {
        id: 'seed-client-1',
        fullName: 'Rahul Verma',
        phone: '+91 9123456780',
        email: 'rahul@email.com',
        dateOfBirth: new Date('1990-05-15'),
        timeOfBirth: '10:30 AM',
        placeOfBirth: 'Delhi, India',
        gender: 'MALE',
        maritalStatus: 'MARRIED',
        occupation: 'Software Engineer',
        notes: 'Interested in career guidance',
        referralCode: 'RAHU4X2K',
      },
    }),
    prisma.client.upsert({
      where: { id: 'seed-client-2' },
      update: {},
      create: {
        id: 'seed-client-2',
        fullName: 'Priya Singh',
        phone: '+91 9123456781',
        email: 'priya@email.com',
        dateOfBirth: new Date('1995-08-22'),
        timeOfBirth: '06:15 AM',
        placeOfBirth: 'Mumbai, India',
        gender: 'FEMALE',
        maritalStatus: 'SINGLE',
        occupation: 'Doctor',
        notes: 'Seeking marriage compatibility analysis',
      },
    }),
    prisma.client.upsert({
      where: { id: 'seed-client-3' },
      update: {},
      create: {
        id: 'seed-client-3',
        fullName: 'Amit Kumar',
        phone: '+91 9123456782',
        email: 'amit@email.com',
        dateOfBirth: new Date('1988-12-03'),
        timeOfBirth: '02:45 PM',
        placeOfBirth: 'Jaipur, India',
        gender: 'MALE',
        maritalStatus: 'MARRIED',
        occupation: 'Business Owner',
        notes: 'Financial prosperity consultation',
      },
    }),
  ]);

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  await prisma.appointment.createMany({
    data: [
      {
        clientId: clients[0].id,
        astrologerId: astrologer.id,
        date: today,
        time: '10:00',
        consultationType: 'CAREER',
        status: 'SCHEDULED',
        fee: 2500,
      },
      {
        clientId: clients[1].id,
        astrologerId: astrologer.id,
        date: tomorrow,
        time: '14:30',
        consultationType: 'MATCHMAKING',
        status: 'SCHEDULED',
        fee: 3500,
      },
      {
        clientId: clients[2].id,
        astrologerId: astrologer.id,
        date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2),
        time: '11:00',
        consultationType: 'FINANCE',
        status: 'COMPLETED',
        fee: 3000,
      },
    ],
    skipDuplicates: true,
  });

  await prisma.servicePackage.createMany({
    data: [
      { name: 'Career Guidance Pack', description: '3 career consultations', sessions: 3, price: 7500, type: 'CAREER' },
      { name: 'Marriage Package', description: 'Kundli + Matchmaking + Follow-up', sessions: 2, price: 10000, type: 'MATCHMAKING' },
      { name: 'Yearly Horoscope', description: 'Annual prediction session', sessions: 4, price: 15000, type: 'HOROSCOPE' },
    ],
    skipDuplicates: true,
  });

  await prisma.gemstone.createMany({
    data: [
      { name: 'Yellow Sapphire', hindiName: 'Pukhraj', planet: 'Jupiter', weight: '5 carat', price: 25000, stock: 10 },
      { name: 'Ruby', hindiName: 'Manik', planet: 'Sun', weight: '3 carat', price: 35000, stock: 5 },
      { name: 'Pearl', hindiName: 'Moti', planet: 'Moon', weight: '4 carat', price: 15000, stock: 8 },
      { name: 'Red Coral', hindiName: 'Moonga', planet: 'Mars', weight: '6 carat', price: 8000, stock: 12 },
    ],
    skipDuplicates: true,
  });

  await prisma.lead.createMany({
    data: [
      { fullName: 'Neha Gupta', phone: '+91 9988776655', email: 'neha@email.com', source: 'INSTAGRAM', status: 'NEW' },
      { fullName: 'Vikram Patel', phone: '+91 8877665544', source: 'WHATSAPP', status: 'CONTACTED', assignedToId: astrologer.id },
    ],
    skipDuplicates: true,
  });

  await prisma.muhurat.createMany({
    data: [
      { title: 'Marriage Muhurat', date: tomorrow, type: 'MARRIAGE', description: 'Shubh vivah muhurat', isAuspicious: true },
      { title: 'Business Launch', date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 5), type: 'BUSINESS', description: 'Ideal for new ventures' },
    ],
    skipDuplicates: true,
  });

  await prisma.astrologerAvailability.createMany({
    data: [
      { userId: astrologer.id, dayOfWeek: 1, startTime: '09:00', endTime: '17:00' },
      { userId: astrologer.id, dayOfWeek: 2, startTime: '09:00', endTime: '17:00' },
      { userId: astrologer.id, dayOfWeek: 3, startTime: '09:00', endTime: '17:00' },
      { userId: astrologer.id, dayOfWeek: 4, startTime: '09:00', endTime: '17:00' },
      { userId: astrologer.id, dayOfWeek: 5, startTime: '09:00', endTime: '13:00' },
      { userId: astrologer.id, dayOfWeek: 6, startTime: '10:00', endTime: '14:00' },
    ],
    skipDuplicates: true,
  });

  const portalPassword = await bcrypt.hash('client123', 12);
  await prisma.clientPortalUser.upsert({
    where: { email: 'rahul@email.com' },
    update: {},
    create: { clientId: clients[0].id, email: 'rahul@email.com', password: portalPassword },
  });

  console.log('Seed completed:', { admin: admin.email, astrologer: astrologer.email, portal: 'rahul@email.com / client123' });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
