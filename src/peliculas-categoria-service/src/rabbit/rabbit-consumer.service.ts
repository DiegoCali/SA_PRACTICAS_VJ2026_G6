import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';

@Controller()
export class RabbitConsumer {
  @EventPattern('cartelera.consultada')
  handleCarteleraConsultada(@Payload() data: { tipo: string; timestamp: string; total: number }) {
    console.log('[RabbitMQ Event] cartelera.consultada:', data);
  }
}
