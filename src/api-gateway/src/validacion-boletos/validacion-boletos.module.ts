import { Module } from '@nestjs/common';
import { AdminModule } from '../admin/admin.module';
import { ComprasModule } from '../compras/compras.module';
import { MetricsModule } from '../metrics/metrics.module';
import { PeliculasModule } from '../peliculas/peliculas.module';
import { SeleccionModule } from '../seleccion/seleccion.module';
import { ValidacionBoletosController } from './validacion-boletos.controller';
import { ValidacionBoletosService } from './validacion-boletos.service';

@Module({
  imports: [ComprasModule, SeleccionModule, AdminModule, PeliculasModule, MetricsModule],
  controllers: [ValidacionBoletosController],
  providers: [ValidacionBoletosService],
})
export class ValidacionBoletosModule {}
