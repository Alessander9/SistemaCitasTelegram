import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request, UsePipes, HttpCode, HttpStatus } from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ClinicGuard } from '../auth/clinic.guard';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiProperty } from '@nestjs/swagger';
import { CreateAppointmentSchema, RescheduleAppointmentSchema, SendOtpSchema, VerifyOtpSchema } from '@integra/validation';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';

// Swagger DTOs
export class SendOtpDto {
  @ApiProperty({ example: 'juan.perez@example.com' })
  email!: string;

  @ApiProperty({ example: '12345678' })
  document!: string;
}

export class VerifyOtpDto {
  @ApiProperty({ example: 'juan.perez@example.com' })
  email!: string;

  @ApiProperty({ example: '123456' })
  code!: string;
}

export class RescheduleDto {
  @ApiProperty({ example: '2026-08-15T10:00:00Z' })
  dateTime!: string;
}

@ApiTags('Appointments')
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Get('public/treatments')
  @ApiOperation({ summary: 'Obtener lista pública de tratamientos' })
  async getPublicTreatments(@Query('clinicId') clinicId: string) {
    return this.appointmentsService.getPublicTreatments(clinicId);
  }

  @Get('public/clinics')
  @ApiOperation({ summary: 'Obtener lista pública de clínicas registradas' })
  async getPublicClinics() {
    return this.appointmentsService.getPublicClinics();
  }

  @Get('public/professionals')
  @ApiOperation({ summary: 'Obtener lista pública de profesionales' })
  async getPublicProfessionals(@Query('clinicId') clinicId: string) {
    return this.appointmentsService.getPublicProfessionals(clinicId);
  }

  @Get('public/availability')
  @ApiOperation({ summary: 'Obtener ranuras de disponibilidad pública para un profesional' })
  async getPublicAvailability(
    @Query('clinicId') clinicId: string,
    @Query('professionalId') professionalId: string,
    @Query('date') date: string,
    @Query('treatmentId') treatmentId: string,
  ) {
    return this.appointmentsService.getAvailability(clinicId, professionalId, date, treatmentId);
  }

  @Post('public/book')
  @ApiOperation({ summary: 'Reservar cita desde la agenda pública' })
  @UsePipes(new ZodValidationPipe(CreateAppointmentSchema))
  async publicBook(@Query('clinicId') clinicId: string, @Body() data: any) {
    return this.appointmentsService.create(clinicId, data);
  }

  @Post('public/otp/send')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Enviar código OTP para autocompletar datos de paciente recurrente' })
  @UsePipes(new ZodValidationPipe(SendOtpSchema))
  async sendOtp(@Query('clinicId') clinicId: string, @Body() body: SendOtpDto) {
    return this.appointmentsService.sendOtp(clinicId, body);
  }

  @Post('public/otp/verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verificar código OTP y retornar datos del paciente' })
  @UsePipes(new ZodValidationPipe(VerifyOtpSchema))
  async verifyOtp(@Body() body: VerifyOtpDto) {
    return this.appointmentsService.verifyOtp(body);
  }

  // ==========================================
  // PRIVATE ENDPOINTS (JWT & Clinic Guard required)
  // ==========================================

  @UseGuards(JwtAuthGuard, ClinicGuard)
  @ApiBearerAuth()
  @Get()
  @ApiOperation({ summary: 'Obtener todas las citas de la clínica' })
  async findAll(@Request() req: any) {
    return this.appointmentsService.findAll(req.user.clinicId);
  }

  @UseGuards(JwtAuthGuard, ClinicGuard)
  @ApiBearerAuth()
  @Post()
  @ApiOperation({ summary: 'Registrar una cita internamente' })
  @UsePipes(new ZodValidationPipe(CreateAppointmentSchema))
  async create(@Request() req: any, @Body() data: any) {
    return this.appointmentsService.create(req.user.clinicId, data);
  }

  @UseGuards(JwtAuthGuard, ClinicGuard)
  @ApiBearerAuth()
  @Patch(':id')
  @ApiOperation({ summary: 'Reprogramar una cita' })
  @UsePipes(new ZodValidationPipe(RescheduleAppointmentSchema))
  async update(
    @Request() req: any,
    @Param('id') id: string,
    @Body() body: RescheduleDto,
  ) {
    return this.appointmentsService.update(req.user.clinicId, id, body.dateTime);
  }

  @UseGuards(JwtAuthGuard, ClinicGuard)
  @ApiBearerAuth()
  @Delete(':id')
  @ApiOperation({ summary: 'Cancelar una cita' })
  async remove(@Request() req: any, @Param('id') id: string) {
    return this.appointmentsService.remove(req.user.clinicId, id);
  }
}
