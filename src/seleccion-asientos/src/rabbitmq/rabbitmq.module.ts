import { Module } from '@nestjs/common';
import { RabbitMQPublisher } from './publisher';
import { RabbitMQConsumer } from './consumer';

@Module({
  providers: [RabbitMQPublisher, RabbitMQConsumer],
  exports: [RabbitMQPublisher, RabbitMQConsumer],
})
export class RabbitMQModule {}