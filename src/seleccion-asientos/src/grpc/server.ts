import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import { join } from 'path';
import { ReservaService } from '../reserva/reserva.service';
import { RabbitMQPublisher } from '../rabbitmq/publisher';

const PROTO_PATH = join(__dirname, '../../../protobufs/reserva.proto');

export class GrpcServer {
  private server: grpc.Server;
  private reservaService: ReservaService;
  private rabbitPublisher: RabbitMQPublisher;

  constructor(reservaService: ReservaService, rabbitPublisher: RabbitMQPublisher) {
    this.server = new grpc.Server();
    this.reservaService = reservaService;
    this.rabbitPublisher = rabbitPublisher;
  }

  async start(port: number = 50051) {
    const packageDefinition = await protoLoader.load(PROTO_PATH, {
      keepCase: true,
      longs: String,
      enums: String,
      defaults: true,
      oneofs: true,
    });

    const proto = grpc.loadPackageDefinition(packageDefinition) as any;
    
    this.server.addService(proto.reserva.ReservaService.service, {
      SeleccionarAsientos: this.seleccionarAsientos.bind(this),
      ObtenerReserva: this.obtenerReserva.bind(this),
      CancelarReserva: this.cancelarReserva.bind(this),
      ObtenerMapa: this.obtenerMapa.bind(this),
      MarcarAsientoEnUso: this.marcarAsientoEnUso.bind(this),
    });

    return new Promise((resolve, reject) => {
      this.server.bindAsync(`0.0.0.0:${port}`, grpc.ServerCredentials.createInsecure(), (err, bindPort) => {
        if (err) {
          reject(err);
        } else {
          this.server.start();
          console.log(`✅ Servidor gRPC corriendo en puerto ${bindPort}`);
          resolve(bindPort);
        }
      });
    });
  }

  private async seleccionarAsientos(call: any, callback: any) {
    try {
      const { salaId, usuarioId, funcionId, asientosIds } = call.request;
      
      const result = await this.reservaService.seleccionarYReservar({
        salaId,
        usuarioId,
        funcionId,
        asientosIds,
      });

      await this.rabbitPublisher.publishReservaCreada({
        reservaId: result.reservaId,
        usuarioId,
        funcionId,
        asientos: asientosIds,
        expiraEn: result.expiraEn.toString(), // ← Convertir Date a string
      });

      await this.rabbitPublisher.publishPagoSolicitado(result.reservaId, asientosIds);

      callback(null, result);
    } catch (error) {
      callback(error, null);
    }
  }

  private async obtenerReserva(call: any, callback: any) {
    try {
      const result = await this.reservaService.obtenerReserva(call.request.reservaId);
      callback(null, result);
    } catch (error) {
      callback(error, null);
    }
  }

  private async cancelarReserva(call: any, callback: any) {
    try {
      const result = await this.reservaService.cancelarReserva(call.request.reservaId);
      await this.rabbitPublisher.publishReservaCancelada(result.reservaId);
      callback(null, result);
    } catch (error) {
      callback(error, null);
    }
  }

  private async obtenerMapa(call: any, callback: any) {
    try {
      const result = await this.reservaService.obtenerMapa(
        call.request.salaId,
        call.request.funcionId
      );
      callback(null, result);
    } catch (error) {
      callback(error, null);
    }
  }

  private async marcarAsientoEnUso(call: any, callback: any) {
    try {
      const { funcionId, asientoCodigo } = call.request;
      const result = await this.reservaService.marcarAsientoEnUso(funcionId, asientoCodigo);
      callback(null, result);
    } catch (error) {
      callback(error, null);
    }
  }

  async stop() {
    return new Promise((resolve) => {
      this.server.tryShutdown(() => {
        console.log('Servidor gRPC detenido');
        resolve(null);
      });
    });
  }
}