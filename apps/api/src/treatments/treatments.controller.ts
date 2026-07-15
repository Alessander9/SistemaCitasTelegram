import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request, UsePipes } from '@nestjs/common';
import { TreatmentsService } from './treatments.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ClinicGuard } from '../auth/clinic.guard';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiProperty } from '@nestjs/swagger';
import { CreateTreatmentSchema, UpdateTreatmentSchema } from '@integra/validation';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';

export class CreateTreatmentDto {
  @ApiProperty({ example: 'Acupuntura' })
  name!: string;

  @ApiProperty({ example: 'Terapia con agujas para alivio del dolor' })
  description?: string;

  @ApiProperty({ example: 60 })
  duration!: number;

  @ApiProperty({ example: 45.0 })
  price!: number;

  @ApiProperty({ example: '#3b82f6' })
  color!: string;

  @ApiProperty({ example: 10 })
  recommendedSessions!: number;
}

export class UpdateTreatmentDto {
  @ApiProperty({ example: 'Acupuntura Avanzada' })
  name?: string;

  @ApiProperty({ example: 'Terapia con agujas mejorada' })
  description?: string;

  @ApiProperty({ example: 75 })
  duration?: number;

  @ApiProperty({ example: 55.0 })
  price?: number;

  @ApiProperty({ example: '#10b981' })
  color?: string;

  @ApiProperty({ example: 8 })
  recommendedSessions?: number;
}

@ApiTags('Treatments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, ClinicGuard)
@Controller('treatments')
export class TreatmentsController {
  constructor(private readonly treatmentsService: TreatmentsService) {}

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo tratamiento' })
  @UsePipes(new ZodValidationPipe(CreateTreatmentSchema))
  async create(@Request() req: any, @Body() data: CreateTreatmentDto) {
    return this.treatmentsService.create(req.user.clinicId, data);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los tratamientos de la clínica' })
  async findAll(@Request() req: any) {
    return this.treatmentsService.findAll(req.user.clinicId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalles de un tratamiento específico' })
  async findOne(@Request() req: any, @Param('id') id: string) {
    return this.treatmentsService.findOne(req.user.clinicId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar un tratamiento existente' })
  @UsePipes(new ZodValidationPipe(UpdateTreatmentSchema))
  async update(
    @Request() req: any,
    @Param('id') id: string,
    @Body() data: UpdateTreatmentDto,
  ) {
    return this.treatmentsService.update(req.user.clinicId, id, data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un tratamiento' })
  async remove(@Request() req: any, @Param('id') id: string) {
    return this.treatmentsService.remove(req.user.clinicId, id);
  }
}
