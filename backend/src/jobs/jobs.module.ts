import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { JobsService } from './jobs.service.js';
import { AlertProcessor } from './alert-processor/alert-processor.service.js';
import { JobsController } from './jobs.controller.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'alerts',
    }),
    PrismaModule,
  ],
  providers: [
    JobsService,
    AlertProcessor,
  ],
  exports: [JobsService],
  controllers: [JobsController],
})
export class JobsModule {}