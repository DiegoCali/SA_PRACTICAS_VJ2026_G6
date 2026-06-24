import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { connect, Channel, ChannelModel } from 'amqplib';
import { ReservaCacheService } from '../cache/reserva-cache.service';

@Injectable()
export class Consumer implements OnModuleInit {
  private readonly logger = new Logger(Consumer.name);
  private conn: ChannelModel;
  private ch: Channel;
  private readonly exchange = 'seat_events';
  private retries = 0;
  private reconectando = false;

  constructor(private readonly cache: ReservaCacheService) {
    this.logger.log('Consumer instanciado');
    // Defer connection to avoid blocking app startup
    setImmediate(() => this.connectWithRetry());
  }

  async onModuleInit() {
    this.logger.log('Consumer.onModuleInit ejecutado');
  }

  private async connectWithRetry() {
    try {
      this.logger.log('Intentando conectar a RabbitMQ...');
      await this.connect();
      await this.setupQueues();
      this.logger.log('Consumer conectado exitosamente');
    } catch (err: any) {
      this.logger.error(`Error conectando a RabbitMQ: ${err.message}`, err.stack);
      this.retries++;
      const delay = Math.min(5000 * this.retries, 30000);
      this.logger.warn(`Reintentando en ${delay / 1000}s (intento ${this.retries})`);
      setTimeout(() => this.connectWithRetry(), delay);
    }
  }

  private handleDisconnect() {
    if (this.reconectando) return;
    this.reconectando = true;
    this.logger.warn('Conexion a RabbitMQ perdida, reconectando...');
    this.retries = 0;
    setTimeout(() => {
      this.reconectando = false;
      this.connectWithRetry();
    }, 2000);
  }

  private async connect() {
    const url = process.env.RABBITMQ_URL || 'amqp://localhost:5672';
    this.logger.log(`Conectando a RabbitMQ en ${url}`);
    this.conn = await connect(url);
    this.ch = await this.conn.createChannel();
    await this.ch.assertExchange(this.exchange, 'direct', { durable: true });
    this.logger.log(`Exchange '${this.exchange}' asegurado`);

    this.conn.on('close', () => this.handleDisconnect());
    this.conn.on('error', (err: any) => this.logger.error(`Conexion RabbitMQ error: ${err.message}`));
    this.ch.on('close', () => this.handleDisconnect());
    this.ch.on('error', (err: any) => this.logger.error(`Canal RabbitMQ error: ${err.message}`));
  }

  private async setupQueues() {
    const q = 'compra_boletos_queue';
    this.logger.log(`Creando queue '${q}'...`);
    await this.ch.assertQueue(q, { durable: true });
    this.logger.log(`Binding '${q}' -> '${this.exchange}' con routingKeys: reserva.created, payment.requested`);
    await this.ch.bindQueue(q, this.exchange, 'reserva.created');
    await this.ch.bindQueue(q, this.exchange, 'payment.requested');

    this.logger.log('Iniciando consumo de mensajes...');
    this.ch.consume(q, async (msg) => {
      if (!msg) return;
      try {
        const content = JSON.parse(msg.content.toString());
        const routingKey = msg.fields.routingKey;
        this.logger.log(`Mensaje recibido: routingKey=${routingKey}, reservaId=${content.reservaId}`);

        const cacheData = {
          reservaId: content.reservaId,
          usuarioId: content.usuarioId || '',
          funcionId: content.funcionId,
          salaId: content.salaId || '',
          asientos: content.asientos || [],
          expiraEn: content.expiraEn || '',
          estado: 'pending_payment',
        };
        this.logger.log(`Guardando en cache: ${JSON.stringify(cacheData)}`);
        await this.cache.save(content.reservaId, cacheData);
        this.logger.log(`Reserva ${content.reservaId} cacheada en memoria`);

        this.ch.ack(msg);
      } catch (error: any) {
        this.logger.error(`Error procesando mensaje: ${error.message}`, error.stack);
        this.ch.nack(msg, false, false);
      }
    });
    this.logger.log('Consumo de mensajes iniciado');
  }

  async close() {
    this.logger.log('Cerrando Consumer...');
    await this.ch?.close();
    await this.conn?.close();
  }
}
