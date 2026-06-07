import { Module } from '@nestjs/common';
import { RabbitPublisher } from './rabbit-publisher.service';
import { RabbitConsumer } from './rabbit-consumer.service';

@Module({
  providers: [RabbitPublisher, RabbitConsumer],
  exports: [RabbitPublisher],
})
export class RabbitModule {}
