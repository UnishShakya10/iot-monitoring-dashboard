
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { JobsService } from '../jobs/jobs.service.js';

export interface Device {
  id: number;
  name: string;
  location: string;
  status: string;
  type: string;
  monitored?: boolean;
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
  constructor(
    private prisma: PrismaService,
    private jobsService: JobsService,
  ) {}

  getDevices(userId: number): Promise<Device[]> {
    return this.prisma.device.findMany({
      where: { userId },
    });
  }

  getDevice(id: number, userId: number): Promise<Device | null> {
    return this.prisma.device.findFirst({
      where: { id, userId },
    });
  }

  createDevice(data: Omit<Device, 'id'>, userId: number): Promise<Device> {
    return this.prisma.device.create({
      data: {
        name: data.name,
        location: data.location,
        status: data.status,
        type: data.type,
        monitored: data.monitored ?? false,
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

  async updateDevice(
    id: number,
    userId: number,
    data: Partial<Omit<Device, 'id'>>,
  ): Promise<Device> {
    const existingDevice = await this.prisma.device.findFirst({
      where: { id, userId },
    });

    if (!existingDevice) {
      throw new NotFoundException('Device not found.');
    }

    const isGoingOffline =
      existingDevice.status !== 'offline' &&
      data.status === 'offline';

    await this.prisma.device.updateMany({
      where: { id, userId },
      data: {
        ...data,
        ...(isGoingOffline ? { offlineAlertPending: true } : {}),
      },
    });

    const updatedDevice = await this.prisma.device.findFirstOrThrow({
      where: { id, userId },
    });

    if (isGoingOffline) {
      try {
        await this.jobsService.addDeviceOfflineAlert(
          updatedDevice.id,
          updatedDevice.name,
        );
      } catch (error) {
        await this.prisma.device.updateMany({
          where: { id, userId },
          data: { offlineAlertPending: false },
        });

        throw error;
      }
    }

    return updatedDevice;
  }

  getAllDevicesForSimulator(): Promise<Device[]> {
    return this.prisma.device.findMany();
  }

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
