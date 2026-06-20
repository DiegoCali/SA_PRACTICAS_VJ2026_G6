import { Module } from '@nestjs/common';
import { ComprasModule } from '../compras/compras.module';
import { SeleccionModule } from '../seleccion/seleccion.module';
import { ValidacionBoletosController } from './validacion-boletos.controller';
import { ValidacionBoletosService } from './validacion-boletos.service';

@Module({
  imports: [ComprasModule, SeleccionModule],
  controllers: [ValidacionBoletosController],
  providers: [ValidacionBoletosService],
})
export class ValidacionBoletosModule {}
