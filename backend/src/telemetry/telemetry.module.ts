import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { TelemetryService } from './telemetry.service.js';
import { TelemetryController } from './telemetry.controller.js';

@Module({
  imports: [PrismaModule],
  providers: [TelemetryService],
  controllers: [TelemetryController],
})
export class TelemetryModule {}