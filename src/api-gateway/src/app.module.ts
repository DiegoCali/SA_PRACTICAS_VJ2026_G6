import { Module } from '@nestjs/common';
import { UbicacionModule } from './ubicacion/ubicacion.module';
import { PeliculasModule } from './peliculas/peliculas.module';
import { AuthModule } from './auth/auth.module';
import { ComprasModule } from './compras/compras.module';
import { SeleccionModule } from './seleccion/seleccion.module';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [UbicacionModule, PeliculasModule, AuthModule, ComprasModule, SeleccionModule, AdminModule],
})
export class AppModule {}
