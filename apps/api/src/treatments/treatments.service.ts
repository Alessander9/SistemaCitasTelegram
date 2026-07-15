import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTreatmentInput, UpdateTreatmentInput } from '@integra/validation';

@Injectable()
export class TreatmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(clinicId: string, data: CreateTreatmentInput) {
    return this.prisma.treatment.create({
      data: {
        name: data.name,
        description: data.description,
        duration: data.duration,
        price: data.price,
        color: data.color,
        recommendedSessions: data.recommendedSessions,
        isActive: data.isActive,
        clinicId,
      },
    });
  }

  async findAll(clinicId: string) {
    return this.prisma.treatment.findMany({
      where: { clinicId },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(clinicId: string, id: string) {
    const treatment = await this.prisma.treatment.findFirst({
      where: { id, clinicId },
    });
    if (!treatment) {
      throw new NotFoundException('Tratamiento no encontrado');
    }
    return treatment;
  }

  async update(clinicId: string, id: string, data: UpdateTreatmentInput) {
    await this.findOne(clinicId, id); // Ensure it exists in this clinic
    return this.prisma.treatment.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        duration: data.duration,
        price: data.price,
        color: data.color,
        recommendedSessions: data.recommendedSessions,
        isActive: data.isActive,
      },
    });
  }

  async remove(clinicId: string, id: string) {
    await this.findOne(clinicId, id); // Ensure it exists in this clinic
    return this.prisma.treatment.delete({
      where: { id },
    });
  }
}
