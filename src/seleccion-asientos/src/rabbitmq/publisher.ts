import { Injectable, OnModuleInit } from '@nestjs/common';
import { connect, Channel, ChannelModel } from 'amqplib';

@Injectable()
export class RabbitMQPublisher implements OnModuleInit {
  private connection: ChannelModel;
  private channel: Channel;
  private readonly exchange = 'seat_events';
  private retries = 0;
  private maxRetries = 10;

  async onModuleInit() {
    await this.connectWithRetry();
  }

  async connectWithRetry() {
    try {
      await this.connect();
    } catch (error) {
      this.retries++;
      if (this.retries <= this.maxRetries) {
        console.log(` RabbitMQ no disponible, reintentando en 5 seg... (${this.retries}/${this.maxRetries})`);
        setTimeout(() => this.connectWithRetry(), 5000);
      } else {
        console.error(' No se pudo conectar a RabbitMQ después de múltiples intentos');
      }
    }
  }

  async connect() {
    const url = process.env.RABBITMQ_URL || 'amqp://localhost:5672';
    this.connection = await connect(url);
    this.channel = await this.connection.createChannel();
    await this.channel.assertExchange(this.exchange, 'direct', { durable: true });
    console.log('RabbitMQ Publisher conectado');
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
    const message = Buffer.from(JSON.stringify(data));
    this.channel.publish(this.exchange, 'reserva.created', message, { persistent: true });
    console.log(` Evento 'reserva.created' para reserva ${data.reservaId}`);
  }

  async publishPagoSolicitado(reservaId: string, asientos: string[]) {
    if (!this.channel) return;
    const message = Buffer.from(JSON.stringify({ reservaId, asientos }));
    this.channel.publish(this.exchange, 'payment.requested', message, { persistent: true });
    console.log(` Evento 'payment.requested' para reserva ${reservaId}`);
  }

  async publishReservaCancelada(reservaId: string) {
    if (!this.channel) return;
    const message = Buffer.from(JSON.stringify({ reservaId }));
    this.channel.publish(this.exchange, 'reserva.cancelled', message, { persistent: true });
    console.log(` Evento 'reserva.cancelled' para reserva ${reservaId}`);
  }

  async close() {
    await this.channel?.close();
    await this.connection?.close();
  }
}