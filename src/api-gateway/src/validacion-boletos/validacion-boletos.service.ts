import { Injectable, Logger } from '@nestjs/common';
import { AdminService } from '../admin/admin.service';
import { ComprasService } from '../compras/compras.service';
import { MetricsService } from '../metrics/metrics.service';
import { PeliculasService } from '../peliculas/peliculas.service';
import { SeleccionService } from '../seleccion/seleccion.service';

@Injectable()
export class ValidacionBoletosService {
  private readonly logger = new Logger(ValidacionBoletosService.name);

  constructor(
    private readonly adminService: AdminService,
    private readonly comprasService: ComprasService,
    private readonly metricsService: MetricsService,
    private readonly peliculasService: PeliculasService,
    private readonly seleccionService: SeleccionService,
  ) {}

  async validarBoleto(codigoQR: string) {
    const startedAt = process.hrtime.bigint();
    let resultado = 'ERROR';

    try {
      const resultadoBoleto = await this.comprasService.validarBoleto(codigoQR);
      resultado = resultadoBoleto.codigo ?? 'UNKNOWN';

      if (resultadoBoleto.codigo !== 'OK') {
        return resultadoBoleto;
      }

      await this.marcarAsientoEnUso(resultadoBoleto.boleto);

      return resultadoBoleto;
    } finally {
      this.metricsService.recordTicketValidation('qr', resultado, this.elapsedSeconds(startedAt));
    }
  }

  async validarBoletoPorId(boletoId: string) {
    const startedAt = process.hrtime.bigint();
    let resultado = 'ERROR';

    try {
      const resultadoBoleto = await this.comprasService.validarBoletoPorId(boletoId);
      resultado = resultadoBoleto.codigo ?? 'UNKNOWN';

      if (resultadoBoleto.codigo !== 'OK') {
        return resultadoBoleto;
      }

      await this.marcarAsientoEnUso(resultadoBoleto.boleto);

      return resultadoBoleto;
    } finally {
      this.metricsService.recordTicketValidation('id', resultado, this.elapsedSeconds(startedAt));
    }
  }

  async buscarBoletos(filters: {
    boletoId?: string;
    fechaInicio?: string;
    fechaFin?: string;
    peliculaId?: number;
  }) {
    const [busqueda, funcionesData, peliculasData] = await Promise.all([
      this.comprasService.buscarBoletos({
        boletoId: filters.boletoId,
        fechaInicio: filters.fechaInicio,
        fechaFin: filters.fechaFin,
      }),
      this.adminService.getAllFunciones(),
      this.peliculasService.getPeliculasAdmin(),
    ]);

    const funcionesPayload = funcionesData as { funciones?: any[] };
    const peliculasPayload = peliculasData as { peliculas?: any[] };

    const funciones = Array.isArray(funcionesPayload.funciones) ? funcionesPayload.funciones : [];
    const peliculas = Array.isArray(peliculasPayload.peliculas) ? peliculasPayload.peliculas : [];

    const funcionPorId = new Map<number, any>(
      funciones.map((funcion: any) => [Number(funcion.id), funcion]),
    );
    const peliculaPorId = new Map<number, any>(
      peliculas.map((pelicula: any) => [Number(pelicula.id), pelicula]),
    );

    const enriquecidos = (busqueda?.boletos ?? []).map((boleto: any) => {
      const funcion = funcionPorId.get(Number(boleto.idFuncion));
      const pelicula = funcion ? peliculaPorId.get(Number(funcion.pelicula_id)) : null;
      return {
        ...boleto,
        peliculaId: funcion ? Number(funcion.pelicula_id) : 0,
        peliculaTitulo: pelicula?.titulo ?? `Película #${funcion?.pelicula_id ?? 'N/D'}`,
        horarioFuncion: funcion?.horario ?? '',
        asientoCodigo: this.extraerCodigoAsiento(boleto.codigoQR) ?? '',
      };
    });

    return {
      boletos:
        filters.peliculaId && filters.peliculaId > 0
          ? enriquecidos.filter((boleto: any) => boleto.peliculaId === filters.peliculaId)
          : enriquecidos,
    };
  }

  private async marcarAsientoEnUso(boleto: { id: number; idFuncion: number; codigoQR: string }) {
    const asientoCodigo = this.extraerCodigoAsiento(boleto.codigoQR);

    if (asientoCodigo) {
      try {
        await this.seleccionService.marcarAsientoEnUso(String(boleto.idFuncion), asientoCodigo);
      } catch (error: any) {
        this.logger.error(
          `Boleto ${boleto.id} validado pero falló marcar asiento en uso: ${error.message}`,
        );
      }
      return;
    }

    this.logger.error(`Boleto ${boleto.id} validado pero no se pudo extraer el código de asiento de codigoQR`);
  }

  private extraerCodigoAsiento(codigoQR: string): string | null {
    try {
      const decoded = Buffer.from(codigoQR, 'base64').toString('utf-8');
      const match = decoded.match(/ASIENTO:([^|]+)/);
      return match ? match[1] : null;
    } catch {
      return null;
    }
  }

  private elapsedSeconds(startedAt: bigint): number {
    return Number(process.hrtime.bigint() - startedAt) / 1_000_000_000;
  }
}
