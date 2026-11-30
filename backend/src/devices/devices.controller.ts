
import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Delete,
  Patch,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';

import { DevicesService, Device } from './devices.service.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';

interface AuthenticatedUser {
  sub: number;
  email: string;
}

@Controller('devices')
@UseGuards(AuthGuard)
export class DevicesController {
  constructor(private devicesService: DevicesService) {}

  // Get all devices belonging to the logged-in user
  @Get()
  getDevices(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<Device[]> {
    return this.devicesService.getDevices(user.sub);
  }

  // Get one device belonging to the logged-in user
  @Get(':id')
  getDevice(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<Device | null> {
    return this.devicesService.getDevice(id, user.sub);
  }

  // Create a device for the logged-in user
  @Post()
  createDevice(
    @Body() body: Omit<Device, 'id'>,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<Device> {
    return this.devicesService.createDevice(body, user.sub);
  }

  // Delete a device belonging to the logged-in user
  @Delete(':id')
  deleteDevice(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<Device> {
    return this.devicesService.deleteDevice(id, user.sub);
  }

  // Update a device belonging to the logged-in user
  @Patch(':id')
  updateDevice(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Partial<Omit<Device, 'id'>>,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<Device> {
    return this.devicesService.updateDevice(id, user.sub, body);
  }
}
