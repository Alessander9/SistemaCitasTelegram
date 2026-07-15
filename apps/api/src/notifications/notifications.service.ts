import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectQueue('notifications') private readonly notificationsQueue: Queue,
    private readonly prisma: PrismaService,
  ) {}

  async enqueueNotification(professionalId: string, message: string) {
    try {
      const professional = await this.prisma.professional.findUnique({
        where: { id: professionalId },
      });

      if (!professional || !professional.telegramChatId) {
        this.logger.warn(`No se encoló notificación: profesional ${professionalId} no tiene Telegram vinculado.`);
        return;
      }

      await this.notificationsQueue.add(
        'send-message',
        {
          chatId: professional.telegramChatId,
          message,
        },
        {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 5000, // retry after 5s, 10s, etc.
          },
        },
      );

      this.logger.log(`Notificación encolada exitosamente para el profesional ${professional.firstName} ${professional.lastName}`);
    } catch (err) {
      this.logger.error('Error al encolar notificación en BullMQ:', err);
    }
  }
}
