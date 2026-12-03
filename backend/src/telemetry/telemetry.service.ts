
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class TelemetryService {
  constructor(private prisma: PrismaService) {}

  // Create telemetry from the background simulator or internal services.
  async createTelemetry(data: {
    deviceId: number;
    temperature: number;
    humidity: number;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const telemetry = await tx.telemetry.create({
        data: {
          deviceId: data.deviceId,
          temperature: data.temperature,
          humidity: data.humidity,
        },
      });

      // Restore the device when fresh telemetry arrives.
      await tx.device.updateMany({
        where: {
          id: data.deviceId,
          status: 'offline',
        },
        data: {
          status: 'online',
          offlineAlertPending: false,
        },
      });

      return telemetry;
    });
  }

  // Create telemetry for a device owned by the logged-in user.
  async createTelemetryForUser(
    data: {
      deviceId: number;
      temperature: number;
      humidity: number;
    },
    userId: number,
  ) {
    const device = await this.prisma.device.findFirst({
      where: {
        id: data.deviceId,
        userId,
      },
    });

    if (!device) {
      throw new NotFoundException('Device not found.');
    }

    return this.createTelemetry(data);
  }

  // Get telemetry only from devices owned by the logged-in user.
  getTelemetry(userId: number) {
    return this.prisma.telemetry.findMany({
      where: {
        device: {
          is: { userId },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // Get readings for one device, only if the user owns it.
  async getTelemetryByDevice(deviceId: number, userId: number) {
    const device = await this.prisma.device.findFirst({
      where: {
        id: deviceId,
        userId,
      },
    });

    if (!device) {
      throw new NotFoundException('Device not found.');
    }

    return this.prisma.telemetry.findMany({
      where: {
        deviceId,
      },
      include: {
        device: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
