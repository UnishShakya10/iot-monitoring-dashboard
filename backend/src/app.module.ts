
import { Module } from '@nestjs/common';
import { DevicesModule } from './devices/devices.module.js';
import { TelemetryModule } from './telemetry/telemetry.module.js';
import { SimulatorModule } from './simulator/simulator.module.js';
import { AuthModule } from './auth/auth.module.js';
import { AutomationsModule } from './automations/automations.module.js';

@Module({
  imports: [
    DevicesModule,
    TelemetryModule,
    SimulatorModule,
    AuthModule,
    AutomationsModule,
  ],
})
export class AppModule {}
