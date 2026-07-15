import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProfessionalInput, UpdateProfessionalInput, ScheduleItemInput, CreateHolidayInput } from '@integra/validation';

@Injectable()
export class ProfessionalsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(clinicId: string, data: CreateProfessionalInput) {
    return this.prisma.professional.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        specialty: data.specialty,
        telegramChatId: data.telegramChatId || undefined,
        isActive: data.isActive,
        userId: data.userId || undefined,
        clinicId,
        treatments: {
          connect: data.treatmentIds.map(id => ({ id })),
        },
      },
      include: {
        treatments: true,
      },
    });
  }

  async findAll(clinicId: string) {
    return this.prisma.professional.findMany({
      where: { clinicId },
      include: {
        treatments: true,
        schedules: true,
        holidays: true,
      },
      orderBy: { lastName: 'asc' },
    });
  }

  async findOne(clinicId: string, id: string) {
    const professional = await this.prisma.professional.findFirst({
      where: { id, clinicId },
      include: {
        treatments: true,
        schedules: true,
        holidays: true,
      },
    });
    if (!professional) {
      throw new NotFoundException('Profesional no encontrado');
    }
    return professional;
  }

  async update(clinicId: string, id: string, data: UpdateProfessionalInput) {
    await this.findOne(clinicId, id); // verify it exists in this clinic

    return this.prisma.professional.update({
      where: { id },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        specialty: data.specialty,
        telegramChatId: data.telegramChatId === null ? null : (data.telegramChatId || undefined),
        isActive: data.isActive,
        userId: data.userId === null ? null : (data.userId || undefined),
        treatments: data.treatmentIds ? {
          set: [], // clear
          connect: data.treatmentIds.map(tid => ({ id: tid })),
        } : undefined,
      },
      include: {
        treatments: true,
      },
    });
  }

  async remove(clinicId: string, id: string) {
    await this.findOne(clinicId, id);
    return this.prisma.professional.delete({
      where: { id },
    });
  }

  // --- Schedule management ---
  async setSchedule(clinicId: string, professionalId: string, scheduleItems: ScheduleItemInput[]) {
    await this.findOne(clinicId, professionalId); // verify ownership

    // Delete existing schedules
    await this.prisma.professionalSchedule.deleteMany({
      where: { professionalId },
    });

    // Create new ones
    return this.prisma.professionalSchedule.createMany({
      data: scheduleItems.map(item => ({
        professionalId,
        dayOfWeek: item.dayOfWeek,
        startTime: item.startTime,
        endTime: item.endTime,
      })),
    });
  }

  // --- Holiday management ---
  async addHoliday(clinicId: string, professionalId: string, data: CreateHolidayInput) {
    await this.findOne(clinicId, professionalId);
    return this.prisma.holiday.create({
      data: {
        professionalId,
        date: new Date(data.date),
        description: data.description,
      },
    });
  }

  async removeHoliday(clinicId: string, professionalId: string, holidayId: string) {
    await this.findOne(clinicId, professionalId);
    const holiday = await this.prisma.holiday.findFirst({
      where: { id: holidayId, professionalId },
    });
    if (!holiday) {
      throw new NotFoundException('Día festivo/vacación no encontrado');
    }
    return this.prisma.holiday.delete({
      where: { id: holidayId },
    });
  }

  // --- Blocked Hours management (Clinic level) ---
  async addBlockedHour(clinicId: string, dateTime: Date, duration: number, description?: string) {
    return this.prisma.blockedHour.create({
      data: {
        clinicId,
        dateTime,
        duration,
        description,
      },
    });
  }

  async findBlockedHours(clinicId: string) {
    return this.prisma.blockedHour.findMany({
      where: { clinicId },
      orderBy: { dateTime: 'asc' },
    });
  }

  async removeBlockedHour(clinicId: string, id: string) {
    const blocked = await this.prisma.blockedHour.findFirst({
      where: { id, clinicId },
    });
    if (!blocked) {
      throw new NotFoundException('Bloqueo de horario no encontrado');
    }
    return this.prisma.blockedHour.delete({
      where: { id },
    });
  }
}
