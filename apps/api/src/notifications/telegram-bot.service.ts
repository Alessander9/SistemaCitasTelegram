import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Telegraf } from 'telegraf';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TelegramBotService implements OnModuleInit {
  private readonly logger = new Logger(TelegramBotService.name);
  private bot!: Telegraf;
  private isMockMode = false;

  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {
    const token = process.env.TELEGRAM_BOT_TOKEN;

    if (!token || token === 'YOUR_TELEGRAM_BOT_TOKEN') {
      this.logger.warn('⚠️ TELEGRAM_BOT_TOKEN no configurado. El Bot de Telegram iniciará en MODO SIMULACIÓN.');
      this.isMockMode = true;
      return;
    }

    try {
      this.bot = new Telegraf(token);
      this.registerCommands();
      this.bot.launch().catch(err => {
        this.logger.error('Error al iniciar el Bot de Telegram, cayendo en modo simulación:', err);
        this.isMockMode = true;
      });
      this.logger.log('🤖 Bot de Telegram iniciado exitosamente.');
    } catch (err) {
      this.logger.error('Error al instanciar Telegraf, cayendo en modo simulación:', err);
      this.isMockMode = true;
    }
  }

  private registerCommands() {
    // Command /start
    this.bot.start((ctx) => {
      const chatId = ctx.chat.id;
      const response = 
        `👋 ¡Hola! Bienvenido al asistente de IntegraClinic.\n\n` +
        `Tu Telegram Chat ID es: \`${chatId}\`\n\n` +
        `Para vincular tu cuenta y recibir alertas de tus citas:\n` +
        `1. Inicia sesión en el panel de control de la clínica.\n` +
        `2. Ve a la sección "Profesionales".\n` +
        `3. Modifica tus datos e ingresa este Chat ID.\n\n` +
        `Una vez vinculado, podrás consultar tu agenda con el comando /agenda`;
      
      ctx.replyWithMarkdown(response);
    });

    // Command /agenda
    this.bot.command('agenda', async (ctx) => {
      const chatId = ctx.chat.id.toString();

      try {
        // Find professional
        const professional = await this.prisma.professional.findFirst({
          where: { telegramChatId: chatId },
        });

        if (!professional) {
          ctx.reply('❌ No se encontró ningún terapeuta vinculado a este Chat ID. Vincula tu cuenta primero.');
          return;
        }

        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);

        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);

        // Fetch today's appointments
        const appointments = await this.prisma.appointment.findMany({
          where: {
            professionalId: professional.id,
            status: { notIn: ['CANCELADO'] },
            dateTime: {
              gte: todayStart,
              lte: todayEnd,
            },
          },
          include: {
            patient: true,
            treatment: true,
          },
          orderBy: { dateTime: 'asc' },
        });

        if (appointments.length === 0) {
          ctx.reply(`📅 Hola ${professional.firstName}, no tienes citas agendadas para el día de hoy.`);
          return;
        }

        let message = `📅 *Agenda de Hoy - ${professional.firstName} ${professional.lastName}*\n\n`;
        appointments.forEach((app) => {
          const time = new Date(app.dateTime).toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit',
          });
          message += `⏰ *${time} hs* - ${app.treatment.name}\n👤 Paciente: ${app.patient.firstName} ${app.patient.lastName}\n\n`;
        });

        ctx.replyWithMarkdown(message);
      } catch (err) {
        this.logger.error('Error al procesar comando /agenda:', err);
        ctx.reply('❌ Ocurrió un error al consultar tu agenda.');
      }
    });
  }

  async sendDirectMessage(chatId: string, message: string) {
    if (this.isMockMode) {
      this.logger.log(`[SIMULACIÓN BOT TELEGRAM] Para ChatID: ${chatId} -> Mensaje: ${message}`);
      return;
    }

    try {
      await this.bot.telegram.sendMessage(chatId, message, { parse_mode: 'Markdown' });
    } catch (err: any) {
      this.logger.error(`Error al enviar mensaje a Telegram (ChatID: ${chatId}):`, err.message);
      if (err.response?.error_code === 429) {
        throw err; // Propagate 429 to let BullMQ retry it with backoff
      }
    }
  }
}
