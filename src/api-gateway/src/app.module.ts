import { Module } from '@nestjs/common';
import { UbicacionModule } from './ubicacion/ubicacion.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [UbicacionModule, AuthModule],
})
export class AppModule {}
