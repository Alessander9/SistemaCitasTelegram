import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAppointmentInput, SendOtpInput, VerifyOtpInput } from '@integra/validation';
import { NotificationsService } from '../notifications/notifications.service';

interface OtpData {
  code: string;
  expiresAt: Date;
  patientId: string;
}

@Injectable()
export class AppointmentsService {
  // In-memory OTP store (in production, use Redis)
  private otpStore = new Map<string, OtpData>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  // --- OTP Verification logic for autocomplete ---
  async sendOtp(clinicId: string, data: SendOtpInput) {
    const patient = await this.prisma.patient.findFirst({
      where: {
        clinicId,
        email: data.email,
        document: data.document,
      },
    });

    if (!patient) {
      throw new NotFoundException('No se encontró ningún paciente con esos datos.');
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digits
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10); // 10 min expiry

    this.otpStore.set(data.email, {
      code,
      expiresAt,
      patientId: patient.id,
    });

    // Mock Email/SMS Send - Outputting to console
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`✉️ MOCK EMAIL RECORDATORIO OTP - IntegraClinic`);
    console.log(`Para: ${data.email}`);
    console.log(`Código de Verificación: ${code}`);
    console.log(`Vence en: 10 minutos`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

    return { success: true, message: 'Código OTP enviado' };
  }

  async verifyOtp(data: VerifyOtpInput) {
    const otp = this.otpStore.get(data.email);

    if (!otp || otp.code !== data.code || otp.expiresAt < new Date()) {
      throw new BadRequestException('Código inválido o expirado.');
    }

    // Retrieve full patient details
    const patient = await this.prisma.patient.findUnique({
      where: { id: otp.patientId },
    });

    this.otpStore.delete(data.email); // consume

    return patient;
  }

  // --- Availability Slots Calculator ---
  async getAvailability(clinicId: string, professionalId: string, dateStr: string, treatmentId: string) {
    const date = new Date(dateStr);
    const dayOfWeek = date.getDay(); // 0-6

    // 1. Fetch treatment duration
    const treatment = await this.prisma.treatment.findFirst({
      where: { id: treatmentId, clinicId },
    });
    if (!treatment) throw new NotFoundException('Tratamiento no encontrado');
    const duration = treatment.duration;

    // 2. Check professional holiday
    const isHoliday = await this.prisma.holiday.findFirst({
      where: {
        professionalId,
        date: {
          gte: new Date(date.setHours(0, 0, 0, 0)),
          lte: new Date(date.setHours(23, 59, 59, 999)),
        },
      },
    });
    if (isHoliday) return []; // Professional is on vacation/holiday

    // 3. Fetch professional schedule for this day
    const schedules = await this.prisma.professionalSchedule.findMany({
      where: { professionalId, dayOfWeek },
    });
    if (schedules.length === 0) return []; // No schedule on this day

    // 4. Fetch general blocked hours for clinic
    const blockedHours = await this.prisma.blockedHour.findMany({
      where: {
        clinicId,
        dateTime: {
          gte: new Date(date.setHours(0, 0, 0, 0)),
          lte: new Date(date.setHours(23, 59, 59, 999)),
        },
      },
    });

    // 5. Fetch existing appointments
    const appointments = await this.prisma.appointment.findMany({
      where: {
        professionalId,
        status: { notIn: ['CANCELADO'] },
        dateTime: {
          gte: new Date(date.setHours(0, 0, 0, 0)),
          lte: new Date(date.setHours(23, 59, 59, 999)),
        },
      },
    });

    const slots: { time: string; dateTime: string; available: boolean }[] = [];

    // Loop through schedules (e.g. 09:00 - 21:00)
    for (const schedule of schedules) {
      const [startHour, startMin] = schedule.startTime.split(':').map(Number);
      const [endHour, endMin] = schedule.endTime.split(':').map(Number);

      const current = new Date(date);
      current.setHours(startHour, startMin, 0, 0);

      const end = new Date(date);
      end.setHours(endHour, endMin, 0, 0);

      while (current.getTime() + duration * 60 * 1000 <= end.getTime()) {
        const slotStart = current.getTime();
        const slotEnd = slotStart + duration * 60 * 1000;

        // Check if slot overlaps with appointments
        const hasAppointmentConflict = appointments.some(app => {
          const appStart = new Date(app.dateTime).getTime();
          const appEnd = appStart + app.duration * 60 * 1000;
          return slotStart < appEnd && slotEnd > appStart;
        });

        // Check if slot overlaps with clinic blocked hours
        const hasBlockedConflict = blockedHours.some(block => {
          const blockStart = new Date(block.dateTime).getTime();
          const blockEnd = blockStart + block.duration * 60 * 1000;
          return slotStart < blockEnd && slotEnd > blockStart;
        });

        const timeString = `${current.getHours().toString().padStart(2, '0')}:${current.getMinutes().toString().padStart(2, '0')}`;
        
        slots.push({
          time: timeString,
          dateTime: current.toISOString(),
          available: !hasAppointmentConflict && !hasBlockedConflict,
        });

        // Advance slot by 30 mins or duration
        current.setMinutes(current.getMinutes() + 30);
      }
    }

    return slots;
  }

  // --- Booking creation and conflict validation ---
  async create(clinicId: string, data: CreateAppointmentInput) {
    const appointmentDate = new Date(data.dateTime);

    // 1. Fetch treatment duration
    const treatment = await this.prisma.treatment.findFirst({
      where: { id: data.treatmentId, clinicId },
    });
    if (!treatment) throw new NotFoundException('Tratamiento no encontrado');
    const duration = treatment.duration;

    // 2. Validate conflict (is professional free at this slot?)
    const slotStart = appointmentDate.getTime();
    const slotEnd = slotStart + duration * 60 * 1000;

    const existingAppointments = await this.prisma.appointment.findMany({
      where: {
        professionalId: data.professionalId,
        status: { notIn: ['CANCELADO'] },
        dateTime: {
          gte: new Date(new Date(appointmentDate).setHours(0, 0, 0, 0)),
          lte: new Date(new Date(appointmentDate).setHours(23, 59, 59, 999)),
        },
      },
    });

    const hasConflict = existingAppointments.some(app => {
      const appStart = new Date(app.dateTime).getTime();
      const appEnd = appStart + app.duration * 60 * 1000;
      return slotStart < appEnd && slotEnd > appStart;
    });

    if (hasConflict) {
      throw new ConflictException('El profesional ya cuenta con una reserva en ese horario.');
    }

    // 3. Resolve Patient
    let patientId = data.patientId;

    if (!patientId && data.patientDetails) {
      const details = data.patientDetails;
      // Check if patient exists in this clinic by document
      let patient = await this.prisma.patient.findFirst({
        where: { clinicId, document: details.document },
      });

      if (!patient) {
        // Create new patient profile
        patient = await this.prisma.patient.create({
          data: {
            clinicId,
            document: details.document,
            firstName: details.firstName,
            lastName: details.lastName,
            email: details.email,
            phone: details.phone,
            birthDate: new Date(details.birthDate),
            sex: details.sex,
            notes: details.notes,
          },
        });
      }
      patientId = patient.id;
    }

    if (!patientId) {
      throw new BadRequestException('Se requieren detalles del paciente o un ID de paciente válido');
    }

    // 4. Create appointment record
    const appRecord = await this.prisma.appointment.create({
      data: {
        clinicId,
        patientId,
        professionalId: data.professionalId,
        treatmentId: data.treatmentId,
        dateTime: appointmentDate,
        duration,
        status: 'RESERVADO',
      },
      include: {
        patient: true,
        professional: true,
        treatment: true,
      },
    });

    const timeStr = new Date(appRecord.dateTime).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    const dateStr = new Date(appRecord.dateTime).toLocaleDateString('es-ES');
    const msg = `🔔 *Nueva Cita Reservada*\n\n👤 Paciente: ${appRecord.patient.firstName} ${appRecord.patient.lastName}\n🍃 Tratamiento: ${appRecord.treatment.name}\n📅 Fecha: ${dateStr}\n⏰ Hora: ${timeStr} hs`;
    this.notificationsService.enqueueNotification(appRecord.professionalId, msg);

    return appRecord;
  }

  async findAll(clinicId: string) {
    return this.prisma.appointment.findMany({
      where: { clinicId },
      include: {
        patient: true,
        professional: true,
        treatment: true,
      },
      orderBy: { dateTime: 'asc' },
    });
  }

  async findOne(clinicId: string, id: string) {
    const appointment = await this.prisma.appointment.findFirst({
      where: { id, clinicId },
      include: {
        patient: true,
        professional: true,
        treatment: true,
      },
    });
    if (!appointment) {
      throw new NotFoundException('Cita no encontrada');
    }
    return appointment;
  }

  async update(clinicId: string, id: string, dateTimeStr: string) {
    const appointment = await this.findOne(clinicId, id);
    const newDate = new Date(dateTimeStr);

    // Validate conflict excluding current appointment
    const slotStart = newDate.getTime();
    const slotEnd = slotStart + appointment.duration * 60 * 1000;

    const existingAppointments = await this.prisma.appointment.findMany({
      where: {
        id: { not: id },
        professionalId: appointment.professionalId,
        status: { notIn: ['CANCELADO'] },
        dateTime: {
          gte: new Date(new Date(newDate).setHours(0, 0, 0, 0)),
          lte: new Date(new Date(newDate).setHours(23, 59, 59, 999)),
        },
      },
    });

    const hasConflict = existingAppointments.some(app => {
      const appStart = new Date(app.dateTime).getTime();
      const appEnd = appStart + app.duration * 60 * 1000;
      return slotStart < appEnd && slotEnd > appStart;
    });

    if (hasConflict) {
      throw new ConflictException('Conflicto de horario: El profesional está ocupado a esa hora.');
    }

    const updatedRecord = await this.prisma.appointment.update({
      where: { id },
      data: {
        dateTime: newDate,
        status: 'REPROGRAMADO',
      },
      include: {
        patient: true,
        professional: true,
        treatment: true,
      },
    });

    const timeStr = new Date(updatedRecord.dateTime).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    const dateStr = new Date(updatedRecord.dateTime).toLocaleDateString('es-ES');
    const msg = `🔄 *Cita Reprogramada*\n\n👤 Paciente: ${updatedRecord.patient.firstName} ${updatedRecord.patient.lastName}\n🍃 Tratamiento: ${updatedRecord.treatment.name}\n📅 Nueva Fecha: ${dateStr}\n⏰ Nueva Hora: ${timeStr} hs`;
    this.notificationsService.enqueueNotification(updatedRecord.professionalId, msg);

    return updatedRecord;
  }

  async remove(clinicId: string, id: string) {
    await this.findOne(clinicId, id);
    return this.prisma.appointment.update({
      where: { id },
      data: { status: 'CANCELADO' },
    });
  }

  async getPublicTreatments(clinicId: string) {
    return this.prisma.treatment.findMany({
      where: { clinicId, isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  async getPublicClinics() {
    return this.prisma.clinic.findMany({
      select: { id: true, name: true },
    });
  }

  async getPublicProfessionals(clinicId: string) {
    return this.prisma.professional.findMany({
      where: { clinicId, isActive: true },
      include: { treatments: true },
      orderBy: { lastName: 'asc' },
    });
  }
}
