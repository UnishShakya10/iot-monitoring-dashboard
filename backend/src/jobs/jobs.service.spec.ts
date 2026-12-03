
import { Test, TestingModule } from '@nestjs/testing';
import { getQueueToken } from '@nestjs/bullmq';
import { JobsService } from './jobs.service.js';
import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('JobsService', () => {
  let service: JobsService;

  const alertQueue = {
    add: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JobsService,
        {
          provide: getQueueToken('alerts'),
          useValue: alertQueue,
        },
      ],
    }).compile();

    service = module.get<JobsService>(JobsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should add an offline alert with the correct job data and options', async () => {
    alertQueue.add.mockResolvedValue({
      id: 'device-offline-10',
    });

    const result = await service.addDeviceOfflineAlert(
      10,
      'Living Room AC',
    );

    expect(alertQueue.add).toHaveBeenCalledTimes(1);

    const [jobName, jobData, jobOptions] =
      alertQueue.add.mock.calls[0];

    expect(jobName).toBe('device-offline');

    expect(jobData).toEqual({
      deviceId: 10,
      deviceName: 'Living Room AC',
      message: 'Living Room AC is offline!',
      createdAt: expect.any(String),
    });

    expect(new Date(jobData.createdAt).toString()).not.toBe(
      'Invalid Date',
    );

    expect(jobOptions).toEqual({
      jobId: 'device-offline-10',
      attempts: 5,
      backoff: {
        type: 'exponential',
        delay: 5000,
      },
      removeOnComplete: true,
      removeOnFail: true,
    });

    expect(result).toEqual({
      message: 'Device offline alert added to queue.',
      jobId: 'device-offline-10',
    });
  });

  it('should use a unique job ID for each device', async () => {
    alertQueue.add
      .mockResolvedValueOnce({ id: 'device-offline-10' })
      .mockResolvedValueOnce({ id: 'device-offline-20' });

    await service.addDeviceOfflineAlert(10, 'Living Room AC');
    await service.addDeviceOfflineAlert(20, 'Bedroom Light');

    expect(alertQueue.add.mock.calls[0][2].jobId).toBe(
      'device-offline-10',
    );

    expect(alertQueue.add.mock.calls[1][2].jobId).toBe(
      'device-offline-20',
    );
  });

  it('should propagate queue errors', async () => {
    alertQueue.add.mockRejectedValue(
      new Error('Redis connection failed'),
    );

    await expect(
      service.addDeviceOfflineAlert(10, 'Living Room AC'),
    ).rejects.toThrow('Redis connection failed');
  });
});
