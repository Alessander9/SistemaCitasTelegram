import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ClinicGuard } from '../auth/clinic.guard';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, ClinicGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Obtener resumen general de analíticas de la clínica' })
  async getSummary(@Request() req: any) {
    return this.analyticsService.getSummary(req.user.clinicId);
  }

  @Get('popularity')
  @ApiOperation({ summary: 'Obtener popularidad de tratamientos' })
  async getPopularity(@Request() req: any) {
    return this.analyticsService.getTreatmentPopularity(req.user.clinicId);
  }

  @Get('trends')
  @ApiOperation({ summary: 'Obtener tendencia mensual de citas e ingresos (últimos 6 meses)' })
  async getTrends(@Request() req: any) {
    return this.analyticsService.getMonthlyTrend(req.user.clinicId);
  }
}
