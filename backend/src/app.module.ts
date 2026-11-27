
import { Module } from '@nestjs/common';
import { DevicesModule } from './devices/devices.module.js';
import { TelemetryModule } from './telemetry/telemetry.module.js';

@Module({
  imports: [DevicesModule, TelemetryModule],
})
export class AppModule {}
