
import { Test, TestingModule } from '@nestjs/testing';
import { SchedulerRegistry } from '@nestjs/schedule';
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { SimulatorService } from './simulator.service.js';
import { DevicesService } from '../devices/devices.service.js';
import { TelemetryService } from '../telemetry/telemetry.service.js';

describe('SimulatorService', () => {
  let service: SimulatorService;
  let intervalExists = false;

  const devicesService = {
    getAllDevicesForSimulator: vi.fn(),
    updateDeviceForSimulator: vi.fn(),
  };

  const telemetryService = {
    createTelemetry: vi.fn(),
  };

  const schedulerRegistry = {
    doesExist: vi.fn(),
    addInterval: vi.fn(),
    deleteInterval: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    vi.useFakeTimers();

    intervalExists = false;

    schedulerRegistry.doesExist.mockImplementation(
      () => intervalExists,
    );

    schedulerRegistry.addInterval.mockImplementation(() => {
      intervalExists = true;
    });

    schedulerRegistry.deleteInterval.mockImplementation(() => {
      intervalExists = false;
    });

    devicesService.getAllDevicesForSimulator.mockResolvedValue([]);
    devicesService.updateDeviceForSimulator.mockResolvedValue({});
    telemetryService.createTelemetry.mockResolvedValue({});

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SimulatorService,
        {
          provide: DevicesService,
          useValue: devicesService,
        },
        {
          provide: TelemetryService,
          useValue: telemetryService,
        },
        {
          provide: SchedulerRegistry,
          useValue: schedulerRegistry,
        },
      ],
    }).compile();

    service = module.get<SimulatorService>(SimulatorService);
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  const runSimulation = async () => {
    await (service as any).runSimulation();
  };

  const startAndRun = async (devices: any[]) => {
    devicesService.getAllDevicesForSimulator.mockResolvedValue(devices);
    service.startSimulation();
    await runSimulation();
  };

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // START SIMULATION

  it('should start the simulation', () => {
    const result = service.startSimulation();

    expect(result).toEqual({
      message: 'Smart home simulation started.',
    });

    expect(schedulerRegistry.addInterval).toHaveBeenCalledTimes(1);
    expect(intervalExists).toBe(true);
  });

  it('should not start another interval when simulation is already running', () => {
    service.startSimulation();

    const result = service.startSimulation();

    expect(result).toEqual({
      message: 'Simulation is already running.',
    });

    expect(schedulerRegistry.addInterval).toHaveBeenCalledTimes(1);
  });

  // STOP SIMULATION

  it('should stop the simulation', () => {
    service.startSimulation();

    const result = service.stopSimulation();

    expect(result).toEqual({
      message: 'Smart home simulation stopped.',
    });

    expect(schedulerRegistry.deleteInterval).toHaveBeenCalledWith(
      'iot-simulation',
    );

    expect(intervalExists).toBe(false);
  });

  it('should not stop simulation when it is not running', () => {
    const result = service.stopSimulation();

    expect(result).toEqual({
      message: 'Simulation is not running.',
    });

    expect(schedulerRegistry.deleteInterval).not.toHaveBeenCalled();
  });

  // SIMULATION STATUS

  it('should return running simulation status', () => {
    service.startSimulation();

    expect(service.getSimulationStatus()).toEqual({
      running: true,
      interval: '5 seconds',
      simulationType: 'Smart home device simulation',
    });
  });

  it('should return stopped simulation status', () => {
    expect(service.getSimulationStatus()).toEqual({
      running: false,
      interval: '5 seconds',
      simulationType: 'Smart home device simulation',
    });
  });

  // DEVICE SIMULATION

  it('should simulate cooling mode correctly', async () => {
    await startAndRun([
      {
        id: 1,
        name: 'Living Room AC',
        type: 'ac',
        isOn: true,
        mode: 'cool',
        fanSpeed: 'high',
        targetTemperature: 22,
        roomTemperature: 27,
        roomHumidity: 60,
      },
    ]);

    expect(devicesService.updateDeviceForSimulator).toHaveBeenCalledWith(
      1,
      {
        roomTemperature: 26.7,
        roomHumidity: 59.8,
        powerConsumption: 1.8,
      },
    );

    expect(telemetryService.createTelemetry).toHaveBeenCalledWith({
      deviceId: 1,
      temperature: 26.7,
      humidity: 59.8,
    });
  });

  it('should simulate dry mode correctly', async () => {
    await startAndRun([
      {
        id: 2,
        name: 'Bedroom AC',
        type: 'ac',
        isOn: true,
        mode: 'dry',
        fanSpeed: 'medium',
        roomTemperature: 26,
        roomHumidity: 60,
      },
    ]);

    expect(devicesService.updateDeviceForSimulator).toHaveBeenCalledWith(
      2,
      {
        roomTemperature: 25.9,
        roomHumidity: 59.2,
        powerConsumption: 1.2,
      },
    );
  });

  it('should simulate fan mode correctly', async () => {
    await startAndRun([
      {
        id: 3,
        name: 'Office AC',
        type: 'ac',
        isOn: true,
        mode: 'fan',
        fanSpeed: 'medium',
        roomTemperature: 25,
        roomHumidity: 60,
      },
    ]);

    expect(devicesService.updateDeviceForSimulator).toHaveBeenCalledWith(
      3,
      {
        roomTemperature: 25.1,
        roomHumidity: 60.1,
        powerConsumption: 0.45,
      },
    );
  });

  it('should simulate an AC that is switched off', async () => {
    await startAndRun([
      {
        id: 4,
        name: 'Guest Room AC',
        type: 'ac',
        isOn: false,
        mode: 'cool',
        fanSpeed: 'low',
        roomTemperature: 24,
        roomHumidity: 50,
      },
    ]);

    expect(devicesService.updateDeviceForSimulator).toHaveBeenCalledWith(
      4,
      {
        roomTemperature: 24.1,
        roomHumidity: 50.5,
        powerConsumption: 0,
      },
    );
  });

  it('should skip devices that are not AC devices', async () => {
    await startAndRun([
      {
        id: 5,
        name: 'Living Room Light',
        type: 'light',
        isOn: true,
      },
    ]);

    expect(devicesService.updateDeviceForSimulator).not.toHaveBeenCalled();
    expect(telemetryService.createTelemetry).not.toHaveBeenCalled();
  });

  // DEFAULT VALUES AND LIMITS

  it('should use default temperature and humidity when values are missing', async () => {
    await startAndRun([
      {
        id: 6,
        name: 'Default AC',
        type: 'ac',
        isOn: false,
      },
    ]);

    expect(devicesService.updateDeviceForSimulator).toHaveBeenCalledWith(
      6,
      {
        roomTemperature: 27,
        roomHumidity: 60,
        powerConsumption: 0,
      },
    );
  });

  it('should not reduce humidity below 35%', async () => {
    await startAndRun([
      {
        id: 7,
        name: 'Dry Room AC',
        type: 'ac',
        isOn: true,
        mode: 'dry',
        fanSpeed: 'medium',
        roomTemperature: 25,
        roomHumidity: 35,
      },
    ]);

    expect(devicesService.updateDeviceForSimulator).toHaveBeenCalledWith(
      7,
      expect.objectContaining({
        roomHumidity: 35,
      }),
    );
  });

  it('should not increase humidity above 75%', async () => {
    await startAndRun([
      {
       
  id: 8,
  name: 'Humid Room AC',
  type: 'ac',
  isOn: true,
  mode: 'fan',
  fanSpeed: 'medium',
  roomTemperature: 27,
  roomHumidity: 75,

      },
    ]);

    expect(devicesService.updateDeviceForSimulator).toHaveBeenCalledWith(
      8,
      expect.objectContaining({
        roomHumidity: 75,
      }),
    );
  });

  // ERROR HANDLING

  it('should handle device retrieval errors without throwing', async () => {
    service.startSimulation();

    devicesService.getAllDevicesForSimulator.mockRejectedValue(
      new Error('Database connection failed'),
    );

    await expect(runSimulation()).resolves.toBeUndefined();
  });

  it('should handle device update errors without throwing', async () => {
    service.startSimulation();

    devicesService.getAllDevicesForSimulator.mockResolvedValue([
      {
        id: 9,
        name: 'Error AC',
        type: 'ac',
        isOn: true,
        mode: 'cool',
        fanSpeed: 'medium',
        roomTemperature: 27,
        roomHumidity: 60,
      },
    ]);

    devicesService.updateDeviceForSimulator.mockRejectedValue(
      new Error('Device update failed'),
    );

    await expect(runSimulation()).resolves.toBeUndefined();

    expect(telemetryService.createTelemetry).not.toHaveBeenCalled();
  });

  it('should handle telemetry creation errors without throwing', async () => {
    service.startSimulation();

    devicesService.getAllDevicesForSimulator.mockResolvedValue([
      {
        id: 10,
        name: 'Telemetry Error AC',
        type: 'ac',
        isOn: true,
        mode: 'cool',
        fanSpeed: 'medium',
        roomTemperature: 27,
        roomHumidity: 60,
      },
    ]);

    telemetryService.createTelemetry.mockRejectedValue(
      new Error('Telemetry save failed'),
    );

    await expect(runSimulation()).resolves.toBeUndefined();

    expect(devicesService.updateDeviceForSimulator).toHaveBeenCalled();
    expect(telemetryService.createTelemetry).toHaveBeenCalled();
  });
});
