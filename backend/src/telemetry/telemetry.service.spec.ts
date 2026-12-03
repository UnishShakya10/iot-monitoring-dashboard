
import { Test, TestingModule } from '@nestjs/testing';
import { TelemetryService } from './telemetry.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('TelemetryService', () => {
  let service: TelemetryService;

  const prisma = {
    $transaction: vi.fn(),
    device: {
      findFirst: vi.fn(),
    },
    telemetry: {
      findMany: vi.fn(),
    },
  };

  const tx = {
    telemetry: {
      create: vi.fn(),
    },
    device: {
      updateMany: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    prisma.$transaction.mockImplementation(async (callback: any) => {
      return callback(tx);
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TelemetryService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
      ],
    }).compile();

    service = module.get<TelemetryService>(TelemetryService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create telemetry and restore an offline device', async () => {
    const telemetryData = {
      deviceId: 10,
      temperature: 28.5,
      humidity: 65,
    };

    const createdTelemetry = {
      id: 1,
      ...telemetryData,
      createdAt: new Date(),
    };

    tx.telemetry.create.mockResolvedValue(createdTelemetry);
    tx.device.updateMany.mockResolvedValue({ count: 1 });

    const result = await service.createTelemetry(telemetryData);

    expect(tx.telemetry.create).toHaveBeenCalledWith({
      data: telemetryData,
    });

    expect(tx.device.updateMany).toHaveBeenCalledWith({
      where: {
        id: 10,
        status: 'offline',
      },
      data: {
        status: 'online',
        offlineAlertPending: false,
      },
    });

    expect(result).toEqual(createdTelemetry);
  });

  it('should create telemetry only for a device owned by the user', async () => {
    const telemetryData = {
      deviceId: 10,
      temperature: 28.5,
      humidity: 65,
    };

    prisma.device.findFirst.mockResolvedValue({
      id: 10,
      userId: 1,
    });

    const createdTelemetry = {
      id: 1,
      ...telemetryData,
    };

    tx.telemetry.create.mockResolvedValue(createdTelemetry);
    tx.device.updateMany.mockResolvedValue({ count: 0 });

    const result = await service.createTelemetryForUser(
      telemetryData,
      1,
    );

    expect(prisma.device.findFirst).toHaveBeenCalledWith({
      where: {
        id: 10,
        userId: 1,
      },
    });

    expect(result).toEqual(createdTelemetry);
  });

  it('should reject telemetry creation for another user device', async () => {
    prisma.device.findFirst.mockResolvedValue(null);

    await expect(
      service.createTelemetryForUser(
        {
          deviceId: 10,
          temperature: 28.5,
          humidity: 65,
        },
        1,
      ),
    ).rejects.toThrow(NotFoundException);

    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('should return telemetry only from devices owned by the user', async () => {
    prisma.telemetry.findMany.mockResolvedValue([]);

    await service.getTelemetry(1);

    expect(prisma.telemetry.findMany).toHaveBeenCalledWith({
      where: {
        device: {
          is: { userId: 1 },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  });

  it('should return telemetry for a device owned by the user', async () => {
    prisma.device.findFirst.mockResolvedValue({
      id: 10,
      userId: 1,
    });

    const readings = [
      {
        id: 1,
        deviceId: 10,
        temperature: 28.5,
        humidity: 65,
      },
    ];

    prisma.telemetry.findMany.mockResolvedValue(readings);

    const result = await service.getTelemetryByDevice(10, 1);

    expect(prisma.device.findFirst).toHaveBeenCalledWith({
      where: {
        id: 10,
        userId: 1,
      },
    });

    expect(prisma.telemetry.findMany).toHaveBeenCalledWith({
      where: {
        deviceId: 10,
      },
      include: {
        device: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    expect(result).toEqual(readings);
  });

  it('should reject telemetry access for another user device', async () => {
    prisma.device.findFirst.mockResolvedValue(null);

    await expect(
      service.getTelemetryByDevice(10, 1),
    ).rejects.toThrow(NotFoundException);

    expect(prisma.telemetry.findMany).not.toHaveBeenCalled();
  });
});
