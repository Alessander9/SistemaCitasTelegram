import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request, UsePipes } from '@nestjs/common';
import { PatientsService } from './patients.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ClinicGuard } from '../auth/clinic.guard';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiProperty } from '@nestjs/swagger';
import { CreatePatientSchema, UpdatePatientSchema, CreateClinicalHistorySchema, UpdateClinicalHistorySchema } from '@integra/validation';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';

// Swagger DTOs
export class CreatePatientDto {
  @ApiProperty({ example: '12345678' })
  document!: string;

  @ApiProperty({ example: 'Juan' })
  firstName!: string;

  @ApiProperty({ example: 'Pérez' })
  lastName!: string;

  @ApiProperty({ example: '1990-05-15T00:00:00Z' })
  birthDate!: string;

  @ApiProperty({ example: 'M' })
  sex!: string;

  @ApiProperty({ example: '987654321' })
  phone!: string;

  @ApiProperty({ example: 'juan.perez@example.com' })
  email!: string;

  @ApiProperty({ example: 'Av. Larco 123, Miraflores', required: false })
  address?: string;

  @ApiProperty({ example: 'María Pérez (Madre) - 987654322', required: false })
  contactPerson?: string;

  @ApiProperty({ example: 'Sin antecedentes de relevancia', required: false })
  background?: string;

  @ApiProperty({ example: 'Alergia a la penicilina', required: false })
  allergies?: string;

  @ApiProperty({ example: 'Ninguno', required: false })
  medications?: string;

  @ApiProperty({ example: 'Hipertensión', required: false })
  diseases?: string;

  @ApiProperty({ example: 'Evitar ventosas fuertes en la espalda alta', required: false })
  contraindications?: string;
}

export class CreateClinicalHistoryDto {
  @ApiProperty({ example: 'Dolor agudo en la zona lumbar' })
  consultationReason!: string;

  @ApiProperty({ example: 'Lumbalgia mecánica' })
  diagnosis!: string;

  @ApiProperty({ example: 'Dolor lumbar inferior' })
  mainPain!: string;

  @ApiProperty({ example: 7 }) // EVA 0-10
  evaScale!: number;

  @ApiProperty({ example: 'Ninguno', required: false })
  medicalBackground?: string;

  @ApiProperty({ example: 'Sedentario, trabaja en oficina', required: false })
  habits?: string;

  @ApiProperty({ example: 'Contractura muscular bilateral en paravertebrales', required: false })
  observedSigns?: string;

  @ApiProperty({ example: 'Restricción de flexión de tronco', required: false })
  initialEvaluation?: string;

  @ApiProperty({ example: 'Disminuir dolor a EVA 3 en 5 sesiones', required: false })
  therapeuticGoals?: string;

  @ApiProperty({ example: 'Acupuntura 10 sesiones + Moxibustión local', required: false })
  treatmentPlanDesc?: string;

  @ApiProperty({ example: 'Paciente reporta leve alivio inmediatamente después', required: false })
  evolution?: string;

  @ApiProperty({ example: 'Aplicar calor húmedo en casa', required: false })
  observations?: string;
}

@ApiTags('Patients')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, ClinicGuard)
@Controller('patients')
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Post()
  @ApiOperation({ summary: 'Registrar un nuevo paciente' })
  @UsePipes(new ZodValidationPipe(CreatePatientSchema))
  async create(@Request() req: any, @Body() data: CreatePatientDto) {
    return this.patientsService.create(req.user.clinicId, data as any);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos los pacientes de la clínica' })
  async findAll(@Request() req: any) {
    return this.patientsService.findAll(req.user.clinicId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener ficha completa de un paciente' })
  async findOne(@Request() req: any, @Param('id') id: string) {
    return this.patientsService.findOne(req.user.clinicId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar datos de un paciente' })
  @UsePipes(new ZodValidationPipe(UpdatePatientSchema))
  async update(
    @Request() req: any,
    @Param('id') id: string,
    @Body() data: any,
  ) {
    return this.patientsService.update(req.user.clinicId, id, data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un paciente de la clínica' })
  async remove(@Request() req: any, @Param('id') id: string) {
    return this.patientsService.remove(req.user.clinicId, id);
  }

  // ==========================================
  // CLINICAL HISTORY ROUTING
  // ==========================================

  @Post(':id/history')
  @ApiOperation({ summary: 'Registrar una consulta en la historia clínica del paciente' })
  @UsePipes(new ZodValidationPipe(CreateClinicalHistorySchema))
  async createHistory(
    @Request() req: any,
    @Param('id') id: string,
    @Body() data: CreateClinicalHistoryDto,
  ) {
    return this.patientsService.createHistory(req.user.clinicId, id, data as any);
  }

  @Get(':id/history')
  @ApiOperation({ summary: 'Obtener todo el historial clínico de un paciente' })
  async findHistories(@Request() req: any, @Param('id') id: string) {
    return this.patientsService.findHistories(req.user.clinicId, id);
  }

  @Get(':id/history/:historyId')
  @ApiOperation({ summary: 'Obtener una ficha específica del historial clínico' })
  async findOneHistory(
    @Request() req: any,
    @Param('id') id: string,
    @Param('historyId') historyId: string,
  ) {
    return this.patientsService.findOneHistory(req.user.clinicId, id, historyId);
  }

  @Patch(':id/history/:historyId')
  @ApiOperation({ summary: 'Actualizar una consulta de la historia clínica' })
  @UsePipes(new ZodValidationPipe(UpdateClinicalHistorySchema))
  async updateHistory(
    @Request() req: any,
    @Param('id') id: string,
    @Param('historyId') historyId: string,
    @Body() data: any,
  ) {
    return this.patientsService.updateHistory(req.user.clinicId, id, historyId, data);
  }

  @Delete(':id/history/:historyId')
  @ApiOperation({ summary: 'Eliminar una consulta de la historia clínica' })
  async removeHistory(
    @Request() req: any,
    @Param('id') id: string,
    @Param('historyId') historyId: string,
  ) {
    return this.patientsService.removeHistory(req.user.clinicId, id, historyId);
  }
}
