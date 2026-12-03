import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service.js';
import { JobsService } from '../jobs/jobs.service.js';

@Injectable()
export class OfflineDetectionService {
  private readonly logger = new Logger(OfflineDetectionService.name);
  private isChecking = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jobsService: JobsService,
  ) {}

  @Interval(30_000)
  async detectOfflineDevices(): Promise<void> {
    if (this.isChecking) return;

    this.isChecking = true;
    this.logger.log('Offline detection check started.');

    try {
      // Step 1: Find monitored devices that are online.
      const devices = await this.prisma.device.findMany({
        where: {
          monitored: true,
          status: 'online',
        },
        select: {
          id: true,
          name: true,
          telemetry: {
            orderBy: {
              createdAt: 'desc',
            },
            take: 1,
            select: {
              createdAt: true,
            },
          },
        },
      });

      const now = Date.now();

      // Step 2: Detect devices that have stopped sending telemetry.
      for (const device of devices) {
        const latestTelemetry = device.telemetry[0];

        if (!latestTelemetry) continue;

        const elapsedTime =
          now - latestTelemetry.createdAt.getTime();

        if (elapsedTime <= 60_000) continue;

        // Step 3: Mark the device offline and set its alert pending.
        const result = await this.prisma.device.updateMany({
          where: {
            id: device.id,
            monitored: true,
            status: 'online',
          },
          data: {
            status: 'offline',
            offlineAlertPending: true,
          },
        });

        if (result.count === 1) {
          this.logger.warn(
            `${device.name} marked offline. Alert is pending.`,
          );
        }
      }

      // Step 4: Retry alerts that are still pending.
      await this.retryPendingAlerts();
    } catch (error) {
      this.logger.error(
        'Offline detection failed.',
        error instanceof Error ? error.stack : String(error),
      );
    } finally {
      this.isChecking = false;
    }
  }

  // Find and retry alerts that have not been processed.
  private async retryPendingAlerts(): Promise<void> {
    const pendingDevices = await this.prisma.device.findMany({
      where: {
        offlineAlertPending: true,
        status: 'offline',
      },
      select: {
        id: true,
        name: true,
      },
    });

    for (const device of pendingDevices) {
      try {
        const alert = await this.jobsService.addDeviceOfflineAlert(
          device.id,
          device.name,
        );

        this.logger.log(
          `Pending alert queued for ${device.name}. Job ID: ${alert.jobId}`,
        );
      } catch (error) {
        this.logger.error(
          `Retry failed for ${device.name}.`,
          error instanceof Error ? error.stack : String(error),
        );
      }
    }
  }
}