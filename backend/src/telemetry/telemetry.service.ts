import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class TelemetryService {
  constructor(private prisma: PrismaService) {}

  createTelemetry(data: {
    deviceId: number;
    temperature: number;
    humidity: number;
  }) {
    return this.prisma.telemetry.create({
      data: {
        deviceId: data.deviceId,
        temperature: data.temperature,
        humidity: data.humidity,
      },
    });
  }

  getTelemetry() {
    return this.prisma.telemetry.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

 getTelemetryByDevice(deviceId: number) {
  return this.prisma.telemetry.findMany({
    where: {
      deviceId: deviceId,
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