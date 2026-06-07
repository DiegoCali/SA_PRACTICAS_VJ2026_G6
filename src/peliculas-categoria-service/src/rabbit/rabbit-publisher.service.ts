import { Injectable, OnModuleInit } from '@nestjs/common';
import { ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';

@Injectable()
export class RabbitPublisher implements OnModuleInit {
  private client: ClientProxy;

  onModuleInit() {
    const rabbitUrl = process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672';
    this.client = ClientProxyFactory.create({
      transport: Transport.RMQ,
      options: {
        urls: [rabbitUrl],
        queue: 'cartelera_consultas',
        queueOptions: { durable: true },
      },
    });
  }

  async publishCarteleraConsultada(data: { tipo: string; timestamp: string; total: number }) {
    return this.client.emit('cartelera.consultada', data);
  }
}
