import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database with robust operational data...');

  // 1. Roles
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

  const adminRole = await prisma.role.findUniqueOrThrow({ where: { name: 'ADMIN' } });
  const professionalRole = await prisma.role.findUniqueOrThrow({ where: { name: 'PROFESIONAL' } });

  // 2. Clinic
  const clinicName = 'IntegraClinic S.A.C.';
  let clinic = await prisma.clinic.findFirst({
    where: { name: clinicName },
  });

  if (!clinic) {
    clinic = await prisma.clinic.create({
      data: { name: clinicName },
    });
  }
  console.log(`Clinic '${clinicName}' seeded.`);

  // 3. Super Admin User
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
      roleId: adminRole.id,
    },
  });
  console.log(`Default Admin seeded: ${adminEmail} (password: Password123!)`);

  // 4. Treatments
  const treatmentsData = [
    { name: 'Acupuntura Clínica', duration: 60, price: 50.0, color: '#0d9488', description: 'Terapia milenaria con agujas estériles para balance energético y alivio de dolores.' },
    { name: 'Reflexología Podal', duration: 45, price: 40.0, color: '#10b981', description: 'Masaje reflexológico en zonas específicas de los pies para reducir la tensión corporal.' },
    { name: 'Auriculoterapia', duration: 30, price: 30.0, color: '#3b82f6', description: 'Estimulación de puntos reflejos en la oreja para combatir ansiedad e insomnio.' },
    { name: 'Masaje Terapéutico', duration: 60, price: 60.0, color: '#f59e0b', description: 'Terapia de tejidos profundos para liberar contracturas y relajar la musculatura.' }
  ];

  const treatments: any[] = [];
  for (const t of treatmentsData) {
    const existing = await prisma.treatment.findFirst({
      where: { name: t.name, clinicId: clinic.id }
    });
    if (!existing) {
      const created = await prisma.treatment.create({
        data: { ...t, clinicId: clinic.id }
      });
      treatments.push(created);
    } else {
      treatments.push(existing);
    }
  }
  console.log('Treatments seeded.');

  // 5. Professionals
  const professionalsData = [
    {
      firstName: 'Juan',
      lastName: 'Pérez',
      specialty: 'Especialista en Acupuntura & Fisioterapia',
      email: 'juan.perez@integraclinic.com',
      treatmentIndices: [0, 3] // Acupuntura & Masajes
    },
    {
      firstName: 'María',
      lastName: 'Gómez',
      specialty: 'Terapeuta en Reflexología & Auriculoterapia',
      email: 'maria.gomez@integraclinic.com',
      treatmentIndices: [1, 2] // Reflexologia & Auriculoterapia
    }
  ];

  for (const p of professionalsData) {
    let user = await prisma.user.findUnique({ where: { email: p.email } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: p.email,
          password: hashedPassword,
          isActive: true,
          clinicId: clinic.id,
          roleId: professionalRole.id,
        }
      });
    }

    let prof = await prisma.professional.findFirst({
      where: { firstName: p.firstName, lastName: p.lastName, clinicId: clinic.id }
    });
    if (!prof) {
      prof = await prisma.professional.create({
        data: {
          firstName: p.firstName,
          lastName: p.lastName,
          specialty: p.specialty,
          userId: user.id,
          clinicId: clinic.id,
          treatments: {
            connect: p.treatmentIndices.map(idx => ({ id: treatments[idx].id }))
          }
        }
      });

      // Create Weekly Schedule for the Professional (Mon - Fri, 09:00 - 13:00 and 14:00 - 19:00)
      const days = [1, 2, 3, 4, 5]; // Mon to Fri
      for (const day of days) {
        await prisma.professionalSchedule.create({
          data: {
            dayOfWeek: day,
            startTime: '09:00',
            endTime: '13:00',
            professionalId: prof.id,
          }
        });
        await prisma.professionalSchedule.create({
          data: {
            dayOfWeek: day,
            startTime: '14:00',
            endTime: '19:00',
            professionalId: prof.id,
          }
        });
      }
    }
  }
  console.log('Professionals and Schedules seeded.');

  // 6. Patients
  const patientsData = [
    { document: '12345678', firstName: 'Carlos', lastName: 'Mendoza', phone: '+51987654321', email: 'carlos.mendoza@example.com', birthDate: new Date('1990-05-15'), sex: 'M' },
    { document: '87654321', firstName: 'Ana', lastName: 'Delgado', phone: '+51912345678', email: 'ana.delgado@example.com', birthDate: new Date('1994-08-22'), sex: 'F' }
  ];

  const patients: any[] = [];
  for (const pat of patientsData) {
    const existing = await prisma.patient.findFirst({ where: { document: pat.document, clinicId: clinic.id } });
    if (!existing) {
      const created = await prisma.patient.create({
        data: { ...pat, clinicId: clinic.id }
      });
      patients.push(created);
    } else {
      patients.push(existing);
    }
  }
  console.log('Patients seeded.');

  // 7. Appointments (Historical & Scheduled)
  const drPerez = await prisma.professional.findFirst({
    where: { firstName: 'Juan', lastName: 'Pérez', clinicId: clinic.id }
  });
  const draGomez = await prisma.professional.findFirst({
    where: { firstName: 'María', lastName: 'Gómez', clinicId: clinic.id }
  });

  if (drPerez && draGomez && patients.length >= 2) {
    const now = new Date();
    
    // Appointment 1: Today, Acupuntura, Reserved
    const app1Time = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 0, 0);
    await prisma.appointment.create({
      data: {
        dateTime: app1Time,
        duration: 60,
        status: 'RESERVADO',
        patientId: patients[0].id,
        professionalId: drPerez.id,
        treatmentId: treatments[0].id,
        clinicId: clinic.id,
      }
    });

    // Appointment 2: Yesterday, Reflexologia, Completado
    const app2Time = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 15, 0, 0);
    const completedApp = await prisma.appointment.create({
      data: {
        dateTime: app2Time,
        duration: 45,
        status: 'COMPLETADO',
        patientId: patients[1].id,
        professionalId: draGomez.id,
        treatmentId: treatments[1].id,
        clinicId: clinic.id,
      }
    });

    // Create Clinical History for the completed appointment
    await prisma.clinicalHistory.create({
      data: {
        consultationReason: 'Dolor plantar agudo tras correr media maratón.',
        diagnosis: 'Fascitis plantar leve.',
        mainPain: 'Dolor talón',
        evaScale: 7,
        evolution: 'Paciente responde favorablemente a la reflexología podal reduciendo tensión.',
        patientId: patients[1].id,
      }
    });

    // Appointment 3: Next week, Auriculoterapia, Confirmado
    const app3Time = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3, 11, 30, 0);
    await prisma.appointment.create({
      data: {
        dateTime: app3Time,
        duration: 30,
        status: 'CONFIRMADO',
        patientId: patients[0].id,
        professionalId: draGomez.id,
        treatmentId: treatments[2].id,
        clinicId: clinic.id,
      }
    });

    // Appointment 4: Cancelled Appointment
    const app4Time = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 2, 16, 0, 0);
    await prisma.appointment.create({
      data: {
        dateTime: app4Time,
        duration: 60,
        status: 'CANCELADO',
        patientId: patients[1].id,
        professionalId: drPerez.id,
        treatmentId: treatments[3].id,
        clinicId: clinic.id,
      }
    });
  }

  console.log('Operational Appointments and Clinical History seeded.');
  console.log('Seeding finished successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
