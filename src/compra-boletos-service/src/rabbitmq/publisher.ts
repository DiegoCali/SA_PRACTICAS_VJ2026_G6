import { Injectable, OnModuleInit } from '@nestjs/common';
import { connect, Channel, ChannelModel } from 'amqplib';

@Injectable()
export class Publisher implements OnModuleInit {
  private conn: ChannelModel;
  private ch: Channel;
  private readonly exchange = 'seat_events';
  private retries = 0;
  private maxRetries = 10;

  async onModuleInit() {
    await this.connectWithRetry();
  }

  private async connectWithRetry() {
    try {
      await this.connect();
    } catch {
      this.retries++;
      if (this.retries <= this.maxRetries) {
        console.log(`RabbitMQ no disponible, reintento ${this.retries}/${this.maxRetries}`);
        setTimeout(() => this.connectWithRetry(), 5000);
      } else {
        console.error('No se pudo conectar a RabbitMQ');
      }
    }
  }

  private async connect() {
    const url = process.env.RABBITMQ_URL || 'amqp://localhost:5672';
    this.conn = await connect(url);
    this.ch = await this.conn.createChannel();
    await this.ch.assertExchange(this.exchange, 'direct', { durable: true });
    console.log('Publisher conectado a RabbitMQ');
  }

  async publishPagoConfirmado(reservaId: string) {
    if (!this.ch) {
      console.log('Canal no disponible');
      return;
    }
    const msg = Buffer.from(JSON.stringify({ reservaId }));
    this.ch.publish(this.exchange, 'payment.confirmed', msg, { persistent: true });
    console.log(`Evento payment.confirmed para reserva ${reservaId}`);
  }

  async close() {
    await this.ch?.close();
    await this.conn?.close();
  }
}
