import { Module, Global } from '@nestjs/common';
import { ReservaCacheService } from './reserva-cache.service';

@Global()
@Module({
  providers: [ReservaCacheService],
  exports: [ReservaCacheService],
})
export class CacheModule {}
