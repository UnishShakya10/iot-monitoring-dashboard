
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

export interface Device {
  id: number;
  name: string;
  location: string;
  status: string;
}

@Injectable()
export class DevicesService {
  constructor(private prisma: PrismaService) {}

  // Get all devices
  getDevices(): Promise<Device[]> {
    return this.prisma.device.findMany();
  }

  // Get one device by ID
  getDevice(id: number): Promise<Device | null> {
    return this.prisma.device.findUnique({
      where: { id },
    });
  }

  // Create a new device
  createDevice(data: Omit<Device, 'id'>): Promise<Device> {
    return this.prisma.device.create({
      data,
    });
  }
  deleteDevice(id: number): Promise<Device> {
  return this.prisma.device.delete({
    where: { id },
  });
}

updateDevice(
  id: number,
  data: Partial<Omit<Device, 'id'>>,
): Promise<Device> {
  return this.prisma.device.update({
    where: { id },
    data,
  });
}
}
