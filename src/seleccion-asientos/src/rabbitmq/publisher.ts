import { Injectable, OnModuleInit } from '@nestjs/common';
import { connect, Channel, ChannelModel } from 'amqplib';

@Injectable()
export class RabbitMQPublisher implements OnModuleInit {
  private connection: ChannelModel;
  private channel: Channel;
  private readonly exchange = 'seat_events';
  private retries = 0;
  private reconectando = false;

  async onModuleInit() {
    await this.connectWithRetry();
  }

  async connectWithRetry() {
    try {
      await this.connect();
    } catch (error) {
      this.retries++;
      const delay = Math.min(5000 * this.retries, 30000);
      console.log(` RabbitMQ no disponible, reintentando en ${delay / 1000}s (intento ${this.retries})`);
      setTimeout(() => this.connectWithRetry(), delay);
    }
  }

  private handleDisconnect() {
    if (this.reconectando) return;
    this.reconectando = true;
    console.log('Conexion a RabbitMQ perdida, reconectando...');
    this.retries = 0;
    setTimeout(() => {
      this.reconectando = false;
      this.connectWithRetry();
    }, 2000);
  }

  async connect() {
    const url = process.env.RABBITMQ_URL || 'amqp://localhost:5672';
    this.connection = await connect(url);
    this.channel = await this.connection.createChannel();
    await this.channel.assertExchange(this.exchange, 'direct', { durable: true });
    console.log('RabbitMQ Publisher conectado');

    this.connection.on('close', () => this.handleDisconnect());
    this.connection.on('error', (err: any) => console.error(`Conexion RabbitMQ error: ${err.message}`));
    this.channel.on('close', () => this.handleDisconnect());
    this.channel.on('error', (err: any) => console.error(`Canal RabbitMQ error: ${err.message}`));
  }

  async publishReservaCreada(data: {
    reservaId: string;
    usuarioId: string;
    funcionId: string;
    asientos: string[];
    expiraEn: string;
  }) {
    if (!this.channel) {
      console.log(' Canal no disponible, mensaje no enviado');
      return;
    }
    try {
      const message = Buffer.from(JSON.stringify(data));
      this.channel.publish(this.exchange, 'reserva.created', message, { persistent: true });
      console.log(` Evento 'reserva.created' para reserva ${data.reservaId}`);
    } catch (error: any) {
      console.error(`No se pudo publicar 'reserva.created': ${error.message}`);
    }
  }

  async publishPagoSolicitado(reservaId: string, asientos: string[]) {
    if (!this.channel) return;
    try {
      const message = Buffer.from(JSON.stringify({ reservaId, asientos }));
      this.channel.publish(this.exchange, 'payment.requested', message, { persistent: true });
      console.log(` Evento 'payment.requested' para reserva ${reservaId}`);
    } catch (error: any) {
      console.error(`No se pudo publicar 'payment.requested': ${error.message}`);
    }
  }

  async publishReservaCancelada(reservaId: string) {
    if (!this.channel) return;
    try {
      const message = Buffer.from(JSON.stringify({ reservaId }));
      this.channel.publish(this.exchange, 'reserva.cancelled', message, { persistent: true });
      console.log(` Evento 'reserva.cancelled' para reserva ${reservaId}`);
    } catch (error: any) {
      console.error(`No se pudo publicar 'reserva.cancelled': ${error.message}`);
    }
  }

  async close() {
    await this.channel?.close();
    await this.connection?.close();
  }
}