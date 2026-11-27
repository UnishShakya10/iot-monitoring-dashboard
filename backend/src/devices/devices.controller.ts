
import { Controller, Get, Post, Param, Body , Delete ,Patch} from '@nestjs/common';
import { DevicesService, Device } from './devices.service.js';


@Controller('devices')
export class DevicesController {
  constructor(private devicesService: DevicesService) {}

  @Get()
  getDevices(): Promise<Device[]> {
    return this.devicesService.getDevices();
  }

  @Get(':id')
  getDevice(@Param('id') id: string): Promise<Device | null> {
    return this.devicesService.getDevice(Number(id));
  }

  @Post()
  createDevice(@Body() body: Omit<Device, 'id'>): Promise<Device> {
    return this.devicesService.createDevice(body);
  }

  @Delete(':id')
deleteDevice(@Param('id') id: string): Promise<Device> {
  return this.devicesService.deleteDevice(Number(id));
}

@Patch(':id')
updateDevice(
  @Param('id') id: string,
  @Body() body: Partial<Omit<Device, 'id'>>,
): Promise<Device> {
  return this.devicesService.updateDevice(Number(id), body);
}
}
