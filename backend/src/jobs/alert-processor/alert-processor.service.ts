
import {
  Injectable,
  Logger,
} from '@nestjs/common';
import {
  Processor,
  WorkerHost,
  OnWorkerEvent,
} from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
@Processor('alerts')
export class AlertProcessor extends WorkerHost {
  private readonly logger = new Logger(AlertProcessor.name);

  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async process(job: Job): Promise<void> {
    if (job.name !== 'device-offline') {
      this.logger.warn(`Unsupported job type: ${job.name}`);
      return;
    }

    const { deviceId, deviceName, message } = job.data;

    this.logger.warn(
      `Processing alert: ${message} (Device ID: ${deviceId})`,
    );

    // Later, we can send an email or notification here.

    this.logger.log(
      `Offline alert processed for ${deviceName}`,
    );

    // Clear the pending flag after successful processing.
    await this.prisma.device.updateMany({
      where: {
        id: deviceId,
        status: 'offline',
        offlineAlertPending: true,
      },
      data: {
        offlineAlertPending: false,
      },
    });

    this.logger.log(
      `Offline alert pending flag cleared for ${deviceName}`,
    );
  }

  @OnWorkerEvent('failed')
  async handleFailedJob(
    job: Job,
    error: Error,
  ): Promise<void> {
    if (job.name !== 'device-offline') {
      return;
    }

    const maxAttempts = job.opts.attempts ?? 1;

    // Wait until BullMQ has exhausted all retry attempts.
    if (job.attemptsMade < maxAttempts) {
      return;
    }

    const { deviceId, deviceName } = job.data;

    this.logger.error(
      `Offline alert permanently failed for ${deviceName} after ${job.attemptsMade} attempts: ${error.message}`,
    );

    try {
      await this.prisma.device.updateMany({
        where: {
          id: deviceId,
          status: 'offline',
          offlineAlertPending: true,
        },
        data: {
          offlineAlertPending: false,
        },
      });

      this.logger.warn(
        `Pending alert flag reset after final failure for ${deviceName}`,
      );
    } catch (resetError) {
      this.logger.error(
        `Could not reset pending alert flag for ${deviceName}`,
        resetError instanceof Error
          ? resetError.stack
          : String(resetError),
      );
    }
  }
}
