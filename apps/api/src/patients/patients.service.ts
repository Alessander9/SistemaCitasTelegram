import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePatientInput, UpdatePatientInput, CreateClinicalHistoryInput, UpdateClinicalHistoryInput } from '@integra/validation';

@Injectable()
export class PatientsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(clinicId: string, data: CreatePatientInput) {
    return this.prisma.patient.create({
      data: {
        clinicId,
        document: data.document,
        firstName: data.firstName,
        lastName: data.lastName,
        birthDate: new Date(data.birthDate),
        sex: data.sex,
        phone: data.phone,
        email: data.email,
        address: data.address,
        contactPerson: data.contactPerson,
        photoUrl: data.photoUrl,
        notes: data.notes,
        background: data.background,
        allergies: data.allergies,
        medications: data.medications,
        diseases: data.diseases,
        contraindications: data.contraindications,
      },
    });
  }

  async findAll(clinicId: string) {
    return this.prisma.patient.findMany({
      where: { clinicId },
      orderBy: { lastName: 'asc' },
    });
  }

  async findOne(clinicId: string, id: string) {
    const patient = await this.prisma.patient.findFirst({
      where: { id, clinicId },
      include: {
        history: {
          orderBy: { createdAt: 'desc' },
          include: { files: true },
        },
        files: true,
        appointments: {
          orderBy: { dateTime: 'desc' },
          include: { professional: true, treatment: true },
        },
      },
    });
    if (!patient) {
      throw new NotFoundException('Paciente no encontrado');
    }
    return patient;
  }

  async update(clinicId: string, id: string, data: UpdatePatientInput) {
    await this.findOne(clinicId, id); // Verify ownership

    return this.prisma.patient.update({
      where: { id },
      data: {
        document: data.document,
        firstName: data.firstName,
        lastName: data.lastName,
        birthDate: data.birthDate ? new Date(data.birthDate) : undefined,
        sex: data.sex,
        phone: data.phone,
        email: data.email,
        address: data.address,
        contactPerson: data.contactPerson,
        photoUrl: data.photoUrl,
        notes: data.notes,
        background: data.background,
        allergies: data.allergies,
        medications: data.medications,
        diseases: data.diseases,
        contraindications: data.contraindications,
      },
    });
  }

  async remove(clinicId: string, id: string) {
    await this.findOne(clinicId, id);
    return this.prisma.patient.delete({
      where: { id },
    });
  }

  // ==========================================
  // CLINICAL HISTORY METHODS
  // ==========================================

  async createHistory(clinicId: string, patientId: string, data: CreateClinicalHistoryInput) {
    await this.findOne(clinicId, patientId); // verify patient belongs to clinic

    return this.prisma.clinicalHistory.create({
      data: {
        patientId,
        consultationReason: data.consultationReason,
        diagnosis: data.diagnosis,
        mainPain: data.mainPain,
        evaScale: data.evaScale,
        medicalBackground: data.medicalBackground,
        habits: data.habits,
        observedSigns: data.observedSigns,
        initialEvaluation: data.initialEvaluation,
        therapeuticGoals: data.therapeuticGoals,
        treatmentPlanDesc: data.treatmentPlanDesc,
        evolution: data.evolution,
        observations: data.observations,
      },
    });
  }

  async findHistories(clinicId: string, patientId: string) {
    await this.findOne(clinicId, patientId);
    return this.prisma.clinicalHistory.findMany({
      where: { patientId },
      orderBy: { createdAt: 'desc' },
      include: { files: true },
    });
  }

  async findOneHistory(clinicId: string, patientId: string, historyId: string) {
    await this.findOne(clinicId, patientId);
    const history = await this.prisma.clinicalHistory.findFirst({
      where: { id: historyId, patientId },
      include: { files: true },
    });
    if (!history) {
      throw new NotFoundException('Ficha de historia clínica no encontrada');
    }
    return history;
  }

  async updateHistory(
    clinicId: string,
    patientId: string,
    historyId: string,
    data: UpdateClinicalHistoryInput,
  ) {
    await this.findOneHistory(clinicId, patientId, historyId); // Verify ownership

    return this.prisma.clinicalHistory.update({
      where: { id: historyId },
      data: {
        consultationReason: data.consultationReason,
        diagnosis: data.diagnosis,
        mainPain: data.mainPain,
        evaScale: data.evaScale,
        medicalBackground: data.medicalBackground,
        habits: data.habits,
        observedSigns: data.observedSigns,
        initialEvaluation: data.initialEvaluation,
        therapeuticGoals: data.therapeuticGoals,
        treatmentPlanDesc: data.treatmentPlanDesc,
        evolution: data.evolution,
        observations: data.observations,
      },
    });
  }

  async removeHistory(clinicId: string, patientId: string, historyId: string) {
    await this.findOneHistory(clinicId, patientId, historyId);
    return this.prisma.clinicalHistory.delete({
      where: { id: historyId },
    });
  }
}
