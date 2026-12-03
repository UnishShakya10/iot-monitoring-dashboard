import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class JobsService {
  constructor(
    @InjectQueue('alerts')
    private readonly alertQueue: Queue,
  ) {}

  async addDeviceOfflineAlert(deviceId: number, deviceName: string) {
    const job = await this.alertQueue.add(
      'device-offline',
      {
        deviceId,
        deviceName,
        message: `${deviceName} is offline!`,
        createdAt: new Date().toISOString(),
      },
      {
        // Prevent duplicate jobs for the same device.
        jobId: `device-offline-${deviceId}`,

        // Retry failed processing up to 5 times.
        attempts: 5,

        // Wait 5 seconds, then 10, 20, 40 seconds...
        backoff: {
          type: 'exponential',
          delay: 5000,
        },

        // Remove jobs after completion or final failure.
        removeOnComplete: true,
        removeOnFail: true,
      },
    );

    return {
      message: 'Device offline alert added to queue.',
      jobId: job.id,
    };
  }
}