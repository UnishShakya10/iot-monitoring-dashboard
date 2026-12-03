import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';

import { TelemetryService } from './telemetry.service.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';

interface AuthenticatedUser {
  sub: number;
  email: string;
}

@Controller('telemetry')
@UseGuards(AuthGuard)
export class TelemetryController {
  constructor(private telemetryService: TelemetryService) {}

  // Create telemetry for the logged-in user's device.
  @Post()
  createTelemetry(
    @Body()
    body: {
      deviceId: number;
      temperature: number;
      humidity: number;
    },
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.telemetryService.createTelemetryForUser(
      body,
      user.sub,
    );
  }

  // Get all telemetry belonging to the logged-in user.
  @Get()
  getTelemetry(
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.telemetryService.getTelemetry(user.sub);
  }

  // Get telemetry for one of the user's devices.
  @Get('device/:deviceId')
  getTelemetryByDevice(
    @Param('deviceId', ParseIntPipe) deviceId: number,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.telemetryService.getTelemetryByDevice(
      deviceId,
      user.sub,
    );
  }
}