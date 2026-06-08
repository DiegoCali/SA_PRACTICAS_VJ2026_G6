import { Injectable, OnModuleInit } from '@nestjs/common';
import { connect, Channel, ChannelModel } from 'amqplib';

@Injectable()
export class RabbitMQConsumer implements OnModuleInit {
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
      await this.setupQueues();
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
    console.log('RabbitMQ Consumer conectado');
  }

  async setupQueues() {
    const paymentQueue = 'payment_confirmed_queue';
    await this.channel.assertQueue(paymentQueue, { durable: true });
    await this.channel.bindQueue(paymentQueue, this.exchange, 'payment.confirmed');
    
    this.channel.consume(paymentQueue, async (msg) => {
      if (msg) {
        const content = JSON.parse(msg.content.toString());
        console.log(` Pago confirmado para reserva ${content.reservaId}`);
        this.channel.ack(msg);
      }
    });
  }

  async close() {
    await this.channel?.close();
    await this.connection?.close();
  }
}