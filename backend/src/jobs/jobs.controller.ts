
import { Body, Controller, Post } from '@nestjs/common';
import { JobsService } from './jobs.service.js';

@Controller('jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Post('test-alert')
  async testAlert(
    @Body() body: { deviceId: number; deviceName: string },
  ) {
    return this.jobsService.addDeviceOfflineAlert(
      body.deviceId,
      body.deviceName,
    );
  }
}
