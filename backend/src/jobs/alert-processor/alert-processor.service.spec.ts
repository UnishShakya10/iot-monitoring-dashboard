
import { Test, TestingModule } from '@nestjs/testing';
import { AlertProcessor } from './alert-processor.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Job } from 'bullmq';

describe('AlertProcessor', () => {
  let service: AlertProcessor;

  const prisma = {
    device: {
      updateMany: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AlertProcessor,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<AlertProcessor>(AlertProcessor);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should clear the pending flag when processing an offline alert', async () => {
    prisma.device.updateMany.mockResolvedValue({ count: 1 });

    const job = {
      name: 'device-offline',
      data: {
        deviceId: 10,
        deviceName: 'Living Room AC',
        message: 'Living Room AC is offline!',
      },
    } as Job;

    await service.process(job);

    expect(prisma.device.updateMany).toHaveBeenCalledWith({
      where: {
        id: 10,
        status: 'offline',
        offlineAlertPending: true,
      },
      data: {
        offlineAlertPending: false,
      },
    });
  });

  it('should not update a device for an unsupported job', async () => {
    const job = {
      name: 'unsupported-job',
      data: {},
    } as Job;

    await service.process(job);

    expect(prisma.device.updateMany).not.toHaveBeenCalled();
  });

  it('should propagate database errors during alert processing', async () => {
    prisma.device.updateMany.mockRejectedValue(
      new Error('Database connection failed'),
    );

    const job = {
      name: 'device-offline',
      data: {
        deviceId: 10,
        deviceName: 'Living Room AC',
        message: 'Living Room AC is offline!',
      },
    } as Job;

    await expect(service.process(job)).rejects.toThrow(
      'Database connection failed',
    );
  });

  it('should not reset the pending flag before all retry attempts are exhausted', async () => {
    const job = {
      name: 'device-offline',
      data: {
        deviceId: 10,
        deviceName: 'Living Room AC',
      },
      opts: { attempts: 5 },
      attemptsMade: 2,
    } as Job;

    await service.handleFailedJob(
      job,
      new Error('Temporary processing failure'),
    );

    expect(prisma.device.updateMany).not.toHaveBeenCalled();
  });

  it('should reset the pending flag after all retry attempts fail', async () => {
    prisma.device.updateMany.mockResolvedValue({ count: 1 });

    const job = {
      name: 'device-offline',
      data: {
        deviceId: 10,
        deviceName: 'Living Room AC',
      },
      opts: { attempts: 5 },
      attemptsMade: 5,
    } as Job;

    await service.handleFailedJob(
      job,
      new Error('Permanent processing failure'),
    );

    expect(prisma.device.updateMany).toHaveBeenCalledWith({
      where: {
        id: 10,
        status: 'offline',
        offlineAlertPending: true,
      },
      data: {
        offlineAlertPending: false,
      },
    });
  });

  it('should not reset the pending flag for an unsupported failed job', async () => {
    const job = {
      name: 'unsupported-job',
      data: {},
      opts: { attempts: 5 },
      attemptsMade: 5,
    } as Job;

    await service.handleFailedJob(job, new Error('Job failed'));

    expect(prisma.device.updateMany).not.toHaveBeenCalled();
  });

  it('should handle database errors during final failure cleanup', async () => {
    prisma.device.updateMany.mockRejectedValue(
      new Error('Database connection failed'),
    );

    const job = {
      name: 'device-offline',
      data: {
        deviceId: 10,
        deviceName: 'Living Room AC',
      },
      opts: { attempts: 5 },
      attemptsMade: 5,
    } as Job;

    await expect(
      service.handleFailedJob(job, new Error('Job failed')),
    ).resolves.toBeUndefined();

    expect(prisma.device.updateMany).toHaveBeenCalled();
  });
});
