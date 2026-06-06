import { Module } from '@nestjs/common';
import { UbicacionModule } from './ubicacion/ubicacion.module';

@Module({
  imports: [UbicacionModule],
})
export class AppModule {}
