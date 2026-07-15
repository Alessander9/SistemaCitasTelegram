import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request, UsePipes, HttpCode, HttpStatus } from '@nestjs/common';
import { ProfessionalsService } from './professionals.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ClinicGuard } from '../auth/clinic.guard';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiProperty } from '@nestjs/swagger';
import { CreateProfessionalSchema, UpdateProfessionalSchema, SetScheduleSchema, CreateHolidaySchema } from '@integra/validation';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';

export class CreateProfessionalDto {
  @ApiProperty({ example: 'Carlos' })
  firstName!: string;

  @ApiProperty({ example: 'Medina' })
  lastName!: string;

  @ApiProperty({ example: 'Acupuntura y Medicina Tradicional China' })
  specialty!: string;

  @ApiProperty({ example: '123456789', required: false })
  telegramChatId?: string;

  @ApiProperty({ example: true, required: false })
  isActive?: boolean;

  @ApiProperty({ example: [], required: false })
  userId?: string;

  @ApiProperty({ example: [], required: false })
  treatmentIds?: string[];
}

export class ScheduleItemDto {
  @ApiProperty({ example: 1 })
  dayOfWeek!: number;

  @ApiProperty({ example: '09:00' })
  startTime!: string;

  @ApiProperty({ example: '18:00' })
  endTime!: string;
}

export class CreateHolidayDto {
  @ApiProperty({ example: '2026-12-25T00:00:00Z' })
  date!: string;

  @ApiProperty({ example: 'Navidad' })
  description?: string;
}

export class CreateBlockedHourDto {
  @ApiProperty({ example: '2026-08-10T14:00:00Z' })
  dateTime!: string;

  @ApiProperty({ example: 120 }) // 2 hours
  duration!: number;

  @ApiProperty({ example: 'Mantenimiento del local' })
  description?: string;
}

@ApiTags('Professionals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, ClinicGuard)
@Controller('professionals')
export class ProfessionalsController {
  constructor(private readonly professionalsService: ProfessionalsService) {}

  @Post()
  @ApiOperation({ summary: 'Registrar un nuevo profesional' })
  @UsePipes(new ZodValidationPipe(CreateProfessionalSchema))
  async create(@Request() req: any, @Body() data: CreateProfessionalDto) {
    return this.professionalsService.create(req.user.clinicId, data as any);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los profesionales de la clínica' })
  async findAll(@Request() req: any) {
    return this.professionalsService.findAll(req.user.clinicId);
  }

  // --- Blocked Hours (Clinic level) ---
  @Post('blocked-hours')
  @ApiOperation({ summary: 'Bloquear un horario en la clínica' })
  async addBlockedHour(@Request() req: any, @Body() body: CreateBlockedHourDto) {
    return this.professionalsService.addBlockedHour(
      req.user.clinicId,
      new Date(body.dateTime),
      body.duration,
      body.description,
    );
  }

  @Get('blocked-hours')
  @ApiOperation({ summary: 'Obtener todos los bloqueos de horario de la clínica' })
  async findBlockedHours(@Request() req: any) {
    return this.professionalsService.findBlockedHours(req.user.clinicId);
  }

  @Delete('blocked-hours/:blockedId')
  @ApiOperation({ summary: 'Eliminar un bloqueo de horario' })
  async removeBlockedHour(@Request() req: any, @Param('blockedId') blockedId: string) {
    return this.professionalsService.removeBlockedHour(req.user.clinicId, blockedId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalles de un profesional específico' })
  async findOne(@Request() req: any, @Param('id') id: string) {
    return this.professionalsService.findOne(req.user.clinicId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar la información de un profesional' })
  @UsePipes(new ZodValidationPipe(UpdateProfessionalSchema))
  async update(
    @Request() req: any,
    @Param('id') id: string,
    @Body() data: any,
  ) {
    return this.professionalsService.update(req.user.clinicId, id, data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un profesional de la clínica' })
  async remove(@Request() req: any, @Param('id') id: string) {
    return this.professionalsService.remove(req.user.clinicId, id);
  }

  // --- Schedules ---
  @Post(':id/schedule')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Configurar la agenda semanal de un profesional' })
  @UsePipes(new ZodValidationPipe(SetScheduleSchema))
  async setSchedule(
    @Request() req: any,
    @Param('id') id: string,
    @Body() scheduleItems: ScheduleItemDto[],
  ) {
    return this.professionalsService.setSchedule(req.user.clinicId, id, scheduleItems);
  }

  // --- Holidays ---
  @Post(':id/holidays')
  @ApiOperation({ summary: 'Añadir un día festivo/vacación para un profesional' })
  @UsePipes(new ZodValidationPipe(CreateHolidaySchema))
  async addHoliday(
    @Request() req: any,
    @Param('id') id: string,
    @Body() body: CreateHolidayDto,
  ) {
    return this.professionalsService.addHoliday(req.user.clinicId, id, body);
  }

  @Delete(':id/holidays/:holidayId')
  @ApiOperation({ summary: 'Eliminar un día festivo/vacación de un profesional' })
  async removeHoliday(
    @Request() req: any,
    @Param('id') id: string,
    @Param('holidayId') holidayId: string,
  ) {
    return this.professionalsService.removeHoliday(req.user.clinicId, id, holidayId);
  }
}
