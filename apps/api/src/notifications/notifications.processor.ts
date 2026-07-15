import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { TelegramBotService } from './telegram-bot.service';
import { Logger } from '@nestjs/common';

@Processor('notifications', {
  limiter: {
    max: 30, // Telegram API limit
    duration: 1000, // per 1 second
  },
})
export class NotificationsProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationsProcessor.name);

  constructor(private readonly botService: TelegramBotService) {
    super();
  }

  async process(job: Job<{ chatId: string; message: string }>): Promise<any> {
    const { chatId, message } = job.data;
    
    // Antigravity Throttling: introduce a 50ms gap to safeguard against Telegram 429
    await new Promise((resolve) => setTimeout(resolve, 50));

    this.logger.log(`Procesando envío de notificación a Telegram (Job ID: ${job.id})`);
    await this.botService.sendDirectMessage(chatId, message);
  }
}
