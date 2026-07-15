import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(clinicId: string) {
    const totalPatients = await this.prisma.patient.count({
      where: { clinicId },
    });

    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const appointmentsThisMonth = await this.prisma.appointment.findMany({
      where: {
        clinicId,
        dateTime: {
          gte: firstDayOfMonth,
          lte: lastDayOfMonth,
        },
      },
      include: {
        treatment: true,
      },
    });

    const totalBookingsThisMonth = appointmentsThisMonth.length;
    const completedOrBooked = appointmentsThisMonth.filter(
      (app) => app.status !== 'CANCELADO',
    );

    const revenueThisMonth = completedOrBooked.reduce((sum, app) => {
      const price = Number(app.treatment.price);
      return sum + (isNaN(price) ? 0 : price);
    }, 0);

    const cancelledBookings = appointmentsThisMonth.filter(
      (app) => app.status === 'CANCELADO',
    ).length;

    const cancellationRate = totalBookingsThisMonth > 0 
      ? Math.round((cancelledBookings / totalBookingsThisMonth) * 100) 
      : 0;

    return {
      totalPatients,
      totalBookingsThisMonth,
      revenueThisMonth,
      cancellationRate,
    };
  }

  async getTreatmentPopularity(clinicId: string) {
    const appointments = await this.prisma.appointment.findMany({
      where: {
        clinicId,
        status: { not: 'CANCELADO' },
      },
      include: {
        treatment: true,
      },
    });

    const popularityMap = new Map<string, { name: string; count: number; color: string }>();

    appointments.forEach((app) => {
      const treatment = app.treatment;
      const existing = popularityMap.get(treatment.id);
      if (existing) {
        existing.count += 1;
      } else {
        popularityMap.set(treatment.id, {
          name: treatment.name,
          count: 1,
          color: treatment.color,
        });
      }
    });

    return Array.from(popularityMap.values()).sort((a, b) => b.count - a.count);
  }

  async getMonthlyTrend(clinicId: string) {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const appointments = await this.prisma.appointment.findMany({
      where: {
        clinicId,
        dateTime: { gte: sixMonthsAgo },
        status: { not: 'CANCELADO' },
      },
      include: {
        treatment: true,
      },
    });

    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const trendMap = new Map<string, { label: string; count: number; revenue: number; key: number }>();

    // Initialize 6 months
    for (let i = 0; i < 6; i++) {
      const targetDate = new Date();
      targetDate.setMonth(targetDate.getMonth() - 5 + i);
      const monthIndex = targetDate.getMonth();
      const year = targetDate.getFullYear();
      const mapKey = `${year}-${monthIndex}`;
      
      trendMap.set(mapKey, {
        label: `${months[monthIndex]}`,
        count: 0,
        revenue: 0,
        key: targetDate.getTime(),
      });
    }

    appointments.forEach((app) => {
      const date = new Date(app.dateTime);
      const mapKey = `${date.getFullYear()}-${date.getMonth()}`;
      const existing = trendMap.get(mapKey);
      
      if (existing) {
        existing.count += 1;
        const price = Number(app.treatment.price);
        existing.revenue += isNaN(price) ? 0 : price;
      }
    });

    return Array.from(trendMap.values()).sort((a, b) => a.key - b.key);
  }
}
