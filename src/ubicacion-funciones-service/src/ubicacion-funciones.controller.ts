import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { CiudadService } from './ciudad/ciudad.service';
import { CineService } from './cine/cine.service';
import { FuncionService } from './funcion/funcion.service';
import { GetCinesByCiudadDto } from './cine/dto/get-cines-by-ciudad.dto';
import { GetFuncionesByCineDto } from './funcion/dto/get-funciones-by-cine.dto';
import { GetFuncionDetalleDto } from './funcion/dto/get-funcion-detalle.dto';

@Controller()
export class UbicacionFuncionesController {
  constructor(
    private readonly ciudadService: CiudadService,
    private readonly cineService: CineService,
    private readonly funcionService: FuncionService,
  ) {}

  @GrpcMethod('UbicacionFuncionesService', 'GetCiudades')
  async getCiudades(_data: Record<string, never>) {
    const ciudades = await this.ciudadService.findActivas();
    return {
      ciudades: ciudades.map((c) => ({ id: c.id, nombre: c.nombre })),
    };
  }

  @GrpcMethod('UbicacionFuncionesService', 'GetCinesByCiudad')
  async getCinesByCiudad(data: GetCinesByCiudadDto) {
    const results = await this.cineService.findByCiudad(data.ciudad_id);
    return {
      cines: results.map(({ cine, funcionesCount }) => ({
        id: cine.id,
        nombre: cine.nombre,
        direccion: cine.direccion,
        funciones_count: funcionesCount,
      })),
    };
  }

  @GrpcMethod('UbicacionFuncionesService', 'GetFuncionesByCine')
  async getFuncionesByCine(data: GetFuncionesByCineDto) {
    const results = await this.funcionService.findByCine(
      data.cine_id,
      data.fecha,
      data.tipo,
    );
    return {
      funciones: results.map(({ funcion, salaNombre, tituloPelicula, tipoPelicula }) => ({
        id: funcion.id,
        pelicula_id: funcion.peliculaId,
        titulo_pelicula: tituloPelicula,
        sala: salaNombre,
        horario: funcion.horario.toISOString(),
        tipo: tipoPelicula,
        precio: funcion.precio,
        formato: funcion.formato,
        idioma: funcion.idioma,
      })),
    };
  }

  @GrpcMethod('UbicacionFuncionesService', 'GetFuncionDetalle')
  async getFuncionDetalle(data: GetFuncionDetalleDto) {
    const result = await this.funcionService.findDetalle(data.funcion_id);
    if (!result) {
      throw new Error(`Función ${data.funcion_id} no encontrada`);
    }
    const { funcion, sala, tituloPelicula, tipoPelicula } = result;
    return {
      id: funcion.id,
      pelicula_id: funcion.peliculaId,
      titulo_pelicula: tituloPelicula,
      sala_id: sala.id,
      sala: sala.nombre,
      horario: funcion.horario.toISOString(),
      tipo: tipoPelicula,
      asientos_disponibles: funcion.asientosDisponibles,
      asientos_totales: sala.capacidad,
      agotada: funcion.asientosDisponibles === 0,
      precio: funcion.precio,
      formato: funcion.formato,
      idioma: funcion.idioma,
      sala_filas: sala.filas,
      sala_asientos_por_fila: sala.asientosPorFila,
    };
  }
}
