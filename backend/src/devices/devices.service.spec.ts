
import { Test, TestingModule } from '@nestjs/testing';
import { DevicesService } from './devices.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { JobsService } from '../jobs/jobs.service.js';
import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('DevicesService', () => {
  let service: DevicesService;

  const prisma = {
    device: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findFirstOrThrow: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
      delete: vi.fn(),
    },
  };

  const jobsService = {
    addDeviceOfflineAlert: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DevicesService,
        { provide: PrismaService, useValue: prisma },
        { provide: JobsService, useValue: jobsService },
      ],
    }).compile();

    service = module.get<DevicesService>(DevicesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return only devices belonging to the requested user', async () => {
    prisma.device.findMany.mockResolvedValue([]);

    await service.getDevices(1);

    expect(prisma.device.findMany).toHaveBeenCalledWith({
      where: { userId: 1 },
    });
  });

  it('should find a device using both device ID and user ID', async () => {
    prisma.device.findFirst.mockResolvedValue(null);

    await service.getDevice(10, 1);

    expect(prisma.device.findFirst).toHaveBeenCalledWith({
      where: { id: 10, userId: 1 },
    });
  });

  it('should create a device with the owner user ID', async () => {
    const deviceData = {
      name: 'Living Room Light',
      location: 'Living Room',
      status: 'online',
      type: 'light',
      room: 'Living Room',
      isOn: true,
      brightness: 80,
      position: null,
      value: null,
      targetTemperature: null,
      roomTemperature: null,
      roomHumidity: null,
      mode: null,
      fanSpeed: null,
      powerConsumption: null,
    };

    prisma.device.create.mockResolvedValue({
      id: 10,
      ...deviceData,
      monitored: false,
      userId: 1,
    });

    await service.createDevice(deviceData, 1);

    expect(prisma.device.create).toHaveBeenCalledWith({
      data: {
        ...deviceData,
        monitored: false,
        userId: 1,
      },
    });
  });

  it('should prevent a user from deleting another user device', async () => {
    prisma.device.findFirst.mockResolvedValue(null);

    await expect(
      service.deleteDevice(10, 1),
    ).rejects.toThrow(NotFoundException);

    expect(prisma.device.delete).not.toHaveBeenCalled();
  });

  it('should prevent a user from updating another user device', async () => {
    prisma.device.findFirst.mockResolvedValue(null);

    await expect(
      service.updateDevice(10, 1, { status: 'offline' }),
    ).rejects.toThrow(NotFoundException);

    expect(prisma.device.updateMany).not.toHaveBeenCalled();
    expect(prisma.device.findFirstOrThrow).not.toHaveBeenCalled();
  });

  it('should queue an alert when a device becomes offline', async () => {
    const existingDevice = {
      id: 10,
      name: 'Living Room Light',
      status: 'online',
    };

    const updatedDevice = {
      ...existingDevice,
      status: 'offline',
      offlineAlertPending: true,
    };

    prisma.device.findFirst.mockResolvedValueOnce(existingDevice);
    prisma.device.findFirstOrThrow.mockResolvedValue(updatedDevice);
    prisma.device.updateMany.mockResolvedValue({ count: 1 });

    await service.updateDevice(10, 1, { status: 'offline' });

    expect(prisma.device.updateMany).toHaveBeenCalledWith({
      where: { id: 10, userId: 1 },
      data: {
        status: 'offline',
        offlineAlertPending: true,
      },
    });

    expect(prisma.device.findFirstOrThrow).toHaveBeenCalledWith({
      where: { id: 10, userId: 1 },
    });

    expect(jobsService.addDeviceOfflineAlert).toHaveBeenCalledWith(
      10,
      'Living Room Light',
    );
  });

  it('should not queue an alert when a device remains online', async () => {
    const device = {
      id: 10,
      name: 'Living Room Light',
      status: 'online',
    };

    prisma.device.findFirst.mockResolvedValueOnce(device);
    prisma.device.findFirstOrThrow.mockResolvedValue(device);
    prisma.device.updateMany.mockResolvedValue({ count: 1 });

    await service.updateDevice(10, 1, { name: 'Updated Light' });

    expect(jobsService.addDeviceOfflineAlert).not.toHaveBeenCalled();
  });

  it('should set offlineAlertPending to true when a device becomes offline', async () => {
    const existingDevice = {
      id: 10,
      name: 'Living Room AC',
      status: 'online',
    };

    const updatedDevice = {
      ...existingDevice,
      status: 'offline',
      offlineAlertPending: true,
    };

    prisma.device.findFirst.mockResolvedValueOnce(existingDevice);
    prisma.device.findFirstOrThrow.mockResolvedValue(updatedDevice);
    prisma.device.updateMany.mockResolvedValue({ count: 1 });

    await service.updateDevice(10, 1, { status: 'offline' });

    expect(prisma.device.updateMany).toHaveBeenCalledWith({
      where: { id: 10, userId: 1 },
      data: {
        status: 'offline',
        offlineAlertPending: true,
      },
    });
  });

  it('should reset offlineAlertPending if adding the alert to the queue fails', async () => {
    const existingDevice = {
      id: 10,
      name: 'Living Room AC',
      status: 'online',
    };

    const updatedDevice = {
      ...existingDevice,
      status: 'offline',
      offlineAlertPending: true,
    };

    prisma.device.findFirst.mockResolvedValueOnce(existingDevice);
    prisma.device.findFirstOrThrow.mockResolvedValue(updatedDevice);
    prisma.device.updateMany.mockResolvedValue({ count: 1 });

    jobsService.addDeviceOfflineAlert.mockRejectedValue(
      new Error('Redis connection failed'),
    );

    await expect(
      service.updateDevice(10, 1, { status: 'offline' }),
    ).rejects.toThrow('Redis connection failed');

    expect(prisma.device.updateMany).toHaveBeenNthCalledWith(2, {
      where: { id: 10, userId: 1 },
      data: { offlineAlertPending: false },
    });
  });
});
