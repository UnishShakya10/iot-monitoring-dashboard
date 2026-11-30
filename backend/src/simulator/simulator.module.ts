import { Module } from '@nestjs/common';
import { DevicesModule } from '../devices/devices.module.js';
import { TelemetryModule } from '../telemetry/telemetry.module.js';
import { SimulatorService } from './simulator.service.js';
import { SimulatorController } from './simulator.controller.js';

@Module({
  imports: [DevicesModule, TelemetryModule],
  controllers: [SimulatorController],
  providers: [SimulatorService],
})
export class SimulatorModule {}