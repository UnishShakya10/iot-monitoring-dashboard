
import { Module } from '@nestjs/common';
import { DevicesController } from './devices.controller.js';
import { DevicesService } from './devices.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { JobsModule } from '../jobs/jobs.module.js';
import { OfflineDetectionService } from './offline-detection.service.js';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    JobsModule,
  ],
  controllers: [DevicesController],
  providers: [
    DevicesService,
    OfflineDetectionService,
  ],
  exports: [DevicesService],
})
export class DevicesModule {}
