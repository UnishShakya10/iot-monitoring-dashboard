
import { Test, TestingModule } from '@nestjs/testing';
import { JobsController } from './jobs.controller.js';
import { JobsService } from './jobs.service.js';
import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('JobsController', () => {
  let controller: JobsController;

  const jobsService = {
    addDeviceOfflineAlert: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [JobsController],
      providers: [
        {
          provide: JobsService,
          useValue: jobsService,
        },
      ],
    }).compile();

    controller = module.get<JobsController>(JobsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should queue an offline alert using the provided device details', async () => {
    const expectedResult = {
      message: 'Device offline alert added to queue.',
      jobId: 'device-offline-10',
    };

    jobsService.addDeviceOfflineAlert.mockResolvedValue(expectedResult);

    const result = await controller.testAlert({
      deviceId: 10,
      deviceName: 'Living Room AC',
    });

    expect(jobsService.addDeviceOfflineAlert).toHaveBeenCalledTimes(1);

    expect(jobsService.addDeviceOfflineAlert).toHaveBeenCalledWith(
      10,
      'Living Room AC',
    );

    expect(result).toEqual(expectedResult);
  });

  it('should propagate queue errors', async () => {
    jobsService.addDeviceOfflineAlert.mockRejectedValue(
      new Error('Redis connection failed'),
    );

    await expect(
      controller.testAlert({
        deviceId: 10,
        deviceName: 'Living Room AC',
      }),
    ).rejects.toThrow('Redis connection failed');
  });
});
