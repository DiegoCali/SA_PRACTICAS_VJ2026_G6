import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { resolveProtoPath } from '../utils/proto-resolver';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'ADMIN_PACKAGE',
        transport: Transport.GRPC,
        options: {
          package: 'admin',
          protoPath: resolveProtoPath('admin-service.proto'),
          url: process.env.ADMIN_SERVICE_URL || 'localhost:50056',
          loader: { keepCase: true },
        },
      },
    ]),
  ],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
