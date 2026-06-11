import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { resolveProtoPath } from '../utils/proto-resolver';
import { AuthModule } from '../auth/auth.module'; // Import AuthModule for JwtAuthGuard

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
    AuthModule,
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
