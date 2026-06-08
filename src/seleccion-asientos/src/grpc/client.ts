import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import { join } from 'path';

const PROTO_PATH = join(__dirname, '../../../protobufs/reserva.proto');

export class GrpcClient {
  private client: any;

  constructor(serviceAddress: string = 'localhost:50051') {
    const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
      keepCase: true,
      longs: String,
      enums: String,
      defaults: true,
      oneofs: true,
    });
    const proto = grpc.loadPackageDefinition(packageDefinition) as any;
    this.client = new proto.reserva.ReservaService(
      serviceAddress,
      grpc.credentials.createInsecure()
    );
  }

  async seleccionarAsientos(data: {
    salaId: string;
    usuarioId: string;
    funcionId: string;
    asientosIds: string[];
  }): Promise<any> {
    return new Promise((resolve, reject) => {
      this.client.SeleccionarAsientos(data, (error: any, response: any) => {
        if (error) reject(error);
        else resolve(response);
      });
    });
  }

  async obtenerReserva(reservaId: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.client.ObtenerReserva({ reservaId }, (error: any, response: any) => {
        if (error) reject(error);
        else resolve(response);
      });
    });
  }

  async cancelarReserva(reservaId: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.client.CancelarReserva({ reservaId }, (error: any, response: any) => {
        if (error) reject(error);
        else resolve(response);
      });
    });
  }

  async obtenerMapa(salaId: string, funcionId: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.client.ObtenerMapa({ salaId, funcionId }, (error: any, response: any) => {
        if (error) reject(error);
        else resolve(response);
      });
    });
  }
}