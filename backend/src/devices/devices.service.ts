
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

export interface Device {
  id: number;
  name: string;
  location: string;
  status: string;
  type: string;
  room: string | null;
  isOn: boolean;
  brightness: number | null;
  position: number | null;
  value: string | null;
  targetTemperature: number | null;
  roomTemperature: number | null;
  roomHumidity: number | null;
  mode: string | null;
  fanSpeed: string | null;
  powerConsumption: number | null;
}

@Injectable()
export class DevicesService {
  constructor(private prisma: PrismaService) {}

  // Get devices belonging to a specific user
  getDevices(userId: number): Promise<Device[]> {
    return this.prisma.device.findMany({
      where: { userId },
    });
  }

  // Get one device belonging to a specific user
  getDevice(id: number, userId: number): Promise<Device | null> {
    return this.prisma.device.findFirst({
      where: { id, userId },
    });
  }

  // Create a device for a specific user
  createDevice(data: Omit<Device, 'id'>, userId: number): Promise<Device> {
    return this.prisma.device.create({
      data: {
        name: data.name,
        location: data.location,
        status: data.status,
        type: data.type,
        room: data.room,
        isOn: data.isOn,
        brightness: data.brightness,
        position: data.position,
        value: data.value,
        targetTemperature: data.targetTemperature,
        roomTemperature: data.roomTemperature,
        roomHumidity: data.roomHumidity,
        mode: data.mode,
        fanSpeed: data.fanSpeed,
        powerConsumption: data.powerConsumption,
        userId,
      },
    });
  }

  // Delete a device belonging to a specific user
  async deleteDevice(id: number, userId: number): Promise<Device> {
    const device = await this.prisma.device.findFirst({
      where: { id, userId },
    });

    if (!device) {
      throw new NotFoundException('Device not found.');
    }

    await this.prisma.device.delete({
      where: { id },
    });

    return device;
  }

  // Update a device belonging to a specific user
  async updateDevice(
    id: number,
    userId: number,
    data: Partial<Omit<Device, 'id'>>,
  ): Promise<Device> {
    const result = await this.prisma.device.updateMany({
      where: { id, userId },
      data,
    });

    if (result.count === 0) {
      throw new NotFoundException('Device not found.');
    }

    return this.prisma.device.findFirstOrThrow({
      where: { id, userId },
    });
  }

  // INTERNAL: Get all devices for the background simulator
  getAllDevicesForSimulator(): Promise<Device[]> {
    return this.prisma.device.findMany();
  }

  // INTERNAL: Update a device for the background simulator
  updateDeviceForSimulator(
    id: number,
    data: Partial<Omit<Device, 'id'>>,
  ): Promise<Device> {
    return this.prisma.device.update({
      where: { id },
      data,
    });
  }
}
