import { Controller, Post, Get } from '@nestjs/common';
import { SimulatorService } from './simulator.service.js';

@Controller('simulator')
export class SimulatorController {
  constructor(private simulatorService: SimulatorService) {}

  @Post('start')
  startSimulation() {
    return this.simulatorService.startSimulation();
  }

  @Post('stop')
  stopSimulation() {
    return this.simulatorService.stopSimulation();
  }

  @Get('status')
  getSimulationStatus() {
    return this.simulatorService.getSimulationStatus();
  }
}