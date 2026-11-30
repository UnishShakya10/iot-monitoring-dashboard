
import { Controller, Get, Post, Body } from '@nestjs/common';

interface Device {
  id: number;
  name: string;
  location: string;
  status: string;
}

let devices: Device[] = [
  {
    id: 1,
    name: 'Temperature Sensor',
    location: 'Kathmandu',
    status: 'online',
  },
  {
    id: 2,
    name: 'Humidity Sensor',
    location: 'Lalitpur',
    status: 'offline',
  },
];

@Controller('devices')
export class AppController {

  @Get()
  getDevices() {
    return devices;
  }

  @Post()
  createDevice(@Body() body: Omit<Device, 'id'>) {
    const newDevice: Device = {
      id: devices.length + 1,
      ...body,
    };

    devices.push(newDevice);

    return {
      message: 'Device created successfully',
      device: newDevice,
    };
  }
}
    