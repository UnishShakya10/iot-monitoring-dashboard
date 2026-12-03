
import { Injectable, Logger } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { DevicesService } from '../devices/devices.service.js';
import { TelemetryService } from '../telemetry/telemetry.service.js';

@Injectable()
export class SimulatorService {
  private readonly logger = new Logger(SimulatorService.name);
  private readonly intervalName = 'iot-simulation';
  private isTickRunning = false;
  private isSimulationRunning = false;

  constructor(
    private devicesService: DevicesService,
    private telemetryService: TelemetryService,
    private schedulerRegistry: SchedulerRegistry,
  ) {}

 startSimulation() {
  if (this.schedulerRegistry.doesExist('interval', this.intervalName)) {
    return { message: 'Simulation is already running.' };
  }

  this.isSimulationRunning = true;

  const interval = setInterval(() => {
    if (this.isSimulationRunning) {
      void this.runSimulation();
    }
  }, 5000);

  this.schedulerRegistry.addInterval(this.intervalName, interval);

  return { message: 'Smart home simulation started.' };
}

  stopSimulation() {
  if (!this.schedulerRegistry.doesExist('interval', this.intervalName)) {
    return { message: 'Simulation is not running.' };
  }

  this.isSimulationRunning = false;
  this.schedulerRegistry.deleteInterval(this.intervalName);

  return { message: 'Smart home simulation stopped.' };
}
  getSimulationStatus() {
    return {
      running: this.schedulerRegistry.doesExist(
        'interval',
        this.intervalName,
      ),
      interval: '5 seconds',
      simulationType: 'Smart home device simulation',
    };
  }

  private async runSimulation() {
    if (this.isTickRunning) return;

    this.isTickRunning = true;

    try {
      const devices =
  await this.devicesService.getAllDevicesForSimulator();

for (const device of devices) {
  if (!this.isSimulationRunning) break;

  if (device.type !== 'ac') continue;
        const currentTemperature = device.roomTemperature ?? 27;
        const currentHumidity = device.roomHumidity ?? 60;

        let temperature = currentTemperature;
        let humidity = currentHumidity;
        let consumption = 0;

        if (device.isOn) {
          const target = device.targetTemperature ?? 22;

          if (device.mode === 'cool' || device.mode === 'auto') {
            temperature -= Math.min(
              Math.max(currentTemperature - target, 0),
              0.3,
            );
          } else if (device.mode === 'dry') {
            temperature -= 0.1;
          } else if (device.mode === 'fan') {
            temperature += (27 - currentTemperature) * 0.05;
          }

          if (device.mode === 'dry') {
            humidity -= 0.8;
          } else if (device.mode === 'cool') {
            humidity -= 0.2;
          } else if (device.mode === 'fan') {
            humidity += 0.1;
          }

          const modeMultiplier =
            device.mode === 'cool' ? 1 :
            device.mode === 'dry' ? 0.8 :
            device.mode === 'fan' ? 0.3 : 0.6;

          const fanMultiplier =
            device.fanSpeed === 'high' ? 1.2 :
            device.fanSpeed === 'medium' ? 1 :
            device.fanSpeed === 'low' ? 0.7 : 0.8;

          consumption = Number(
            (1.5 * modeMultiplier * fanMultiplier).toFixed(2),
          );
        } else {
          temperature += (27 - currentTemperature) * 0.05;
          humidity += (60 - currentHumidity) * 0.05;
        }

        temperature = Number(temperature.toFixed(1));
        humidity = Number(
          Math.max(35, Math.min(75, humidity)).toFixed(1),
        );

       await this.devicesService.updateDeviceForSimulator(device.id, {
        roomTemperature: temperature,
        roomHumidity: humidity,
        powerConsumption: consumption,
      });

      if (!this.isSimulationRunning) break;

      await this.telemetryService.createTelemetry({
          deviceId: device.id,
          temperature,
          humidity,
        });

        this.logger.log(
          `${device.name}: ${temperature}°C | ${humidity}% humidity | ${consumption} kW`,
        );
      }
    } catch (error) {
      this.logger.error('Simulation update failed', error);
    } finally {
      this.isTickRunning = false;
    }
  }
}
