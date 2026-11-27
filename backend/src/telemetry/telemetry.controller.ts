import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { TelemetryService } from './telemetry.service.js';

@Controller('telemetry')
export class TelemetryController {
  constructor(private telemetryService: TelemetryService) {}

  @Post()
  createTelemetry(
    @Body()
    body: {
      deviceId: number;
      temperature: number;
      humidity: number;
    },
  ) {
    return this.telemetryService.createTelemetry(body);
  }

  @Get()
  getTelemetry() {
    return this.telemetryService.getTelemetry();
  }

  @Get('device/:deviceId')
  getTelemetryByDevice(@Param('deviceId') deviceId: string) {
    return this.telemetryService.getTelemetryByDevice(Number(deviceId));
  }
}