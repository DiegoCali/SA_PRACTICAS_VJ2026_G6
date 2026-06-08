import { Module } from '@nestjs/common';
import { Publisher } from './publisher';

@Module({
  providers: [Publisher],
  exports: [Publisher],
})
export class RabbitMQModule {}
