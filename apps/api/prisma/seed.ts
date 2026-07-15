import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create default Roles
  const roles = [
    { name: 'SUPER_ADMIN', description: 'Super Administrador de la plataforma SaaS' },
    { name: 'ADMIN', description: 'Administrador de la clínica' },
    { name: 'RECEPCIONISTA', description: 'Recepcionista de la clínica' },
    { name: 'PROFESIONAL', description: 'Profesional de la salud/terapeuta' },
    { name: 'PACIENTE', description: 'Paciente de la clínica' },
  ];

  for (const role of roles) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: {},
      create: role,
    });
  }
  console.log('Roles seeded.');

  // Create default Clinic
  const clinicName = 'IntegraClinic S.A.C.';
  let clinic = await prisma.clinic.findFirst({
    where: { name: clinicName },
  });

  if (!clinic) {
    clinic = await prisma.clinic.create({
      data: {
        name: clinicName,
      },
    });
  }
  console.log(`Clinic '${clinicName}' seeded.`);

  // Get SUPER_ADMIN role
  const superAdminRole = await prisma.role.findUniqueOrThrow({
    where: { name: 'SUPER_ADMIN' },
  });

  // Create default Super Admin User
  const adminEmail = 'admin@integraclinic.com';
  const hashedPassword = await bcrypt.hash('Password123!', 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      password: hashedPassword,
      isActive: true,
      clinicId: clinic.id,
      roleId: superAdminRole.id,
    },
  });

  console.log(`Default Super Admin seeded: ${adminEmail} (password: Password123!)`);
  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
