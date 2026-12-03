
import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ScheduleModule } from '@nestjs/schedule';

import { DevicesModule } from './devices/devices.module.js';
import { TelemetryModule } from './telemetry/telemetry.module.js';
import { SimulatorModule } from './simulator/simulator.module.js';
import { AuthModule } from './auth/auth.module.js';
import { AutomationsModule } from './automations/automations.module.js';
import { JobsModule } from './jobs/jobs.module.js';

@Module({
  imports: [
    ScheduleModule.forRoot(),

    BullModule.forRoot({
      connection: {
        host: 'localhost',
        port: 6379,
      },
    }),

    DevicesModule,
    TelemetryModule,
    SimulatorModule,
    AuthModule,
    AutomationsModule,
    JobsModule,
  ],
})
export class AppModule {}

