import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { UbicacionModule } from './ubicacion/ubicacion.module';
import { PeliculasModule } from './peliculas/peliculas.module';
import { AuthModule } from './auth/auth.module';
import { ComprasModule } from './compras/compras.module';
import { SeleccionModule } from './seleccion/seleccion.module';
import { AdminModule } from './admin/admin.module';
import { ValidacionBoletosModule } from './validacion-boletos/validacion-boletos.module';
import { AuthGuard } from './common/guards/auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { HealthModule } from './health/health.module';
import { MetricsModule } from './metrics/metrics.module';

@Module({
  imports: [
    AuthModule,
    UbicacionModule,
    PeliculasModule,
    ComprasModule,
    SeleccionModule,
    AdminModule,
    ValidacionBoletosModule,
    HealthModule,
    MetricsModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
