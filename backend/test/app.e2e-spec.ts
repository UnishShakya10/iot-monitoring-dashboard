
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';

import { AuthController } from '../src/auth/auth.controller.js';
import { AuthService } from '../src/auth/auth.service.js';

import { DevicesController } from '../src/devices/devices.controller.js';
import { DevicesService } from '../src/devices/devices.service.js';

import { TelemetryController } from '../src/telemetry/telemetry.controller.js';
import { TelemetryService } from '../src/telemetry/telemetry.service.js';

import { AutomationsController } from '../src/automations/automations.controller.js';
import { AutomationsService } from '../src/automations/automations.service.js';

import { JobsController } from '../src/jobs/jobs.controller.js';
import { JobsService } from '../src/jobs/jobs.service.js';

import { SimulatorController } from '../src/simulator/simulator.controller.js';
import { SimulatorService } from '../src/simulator/simulator.service.js';

describe('Smart IoT Monitoring API (e2e)', () => {
  let app: INestApplication;

  // AUTH SERVICE MOCK
  const authServiceMock = {
    signup: vi.fn().mockResolvedValue({
      message: 'Signup successful',
    }),
    login: vi.fn(),
    updateProfile: vi.fn(),
    changePassword: vi.fn(),
  };

  // DEVICES SERVICE MOCK
  const devicesServiceMock = {
    getDevices: vi.fn().mockResolvedValue([
      {
        id: 1,
        name: 'Temperature Sensor',
        location: 'Kathmandu',
        status: 'online',
      },
    ]),
    getDevice: vi.fn(),
    createDevice: vi.fn().mockResolvedValue({
      id: 2,
      name: 'Humidity Sensor',
      location: 'Lalitpur',
      status: 'online',
    }),
    updateDevice: vi.fn().mockResolvedValue({
      id: 1,
      name: 'Temperature Sensor',
      location: 'Bhaktapur',
      status: 'online',
    }),
    deleteDevice: vi.fn().mockResolvedValue({
      id: 1,
      name: 'Temperature Sensor',
      location: 'Kathmandu',
      status: 'online',
    }),
  };

  // TELEMETRY SERVICE MOCK
  const telemetryServiceMock = {
    createTelemetryForUser: vi.fn().mockResolvedValue({
      id: 1,
      deviceId: 2,
      temperature: 28.5,
      humidity: 65,
    }),
    getTelemetry: vi.fn().mockResolvedValue([]),
    getTelemetryByDevice: vi.fn(),
  };

  // AUTOMATIONS SERVICE MOCK
  const automationsServiceMock = {
    list: vi.fn().mockResolvedValue([]),

    create: vi.fn().mockResolvedValue({
      id: 1,
      name: 'Turn off light at night',
      triggerType: 'schedule',
      scheduleTime: '22:00',
      timeZone: 'Asia/Kathmandu',
      enabled: true,
      actions: [
        {
          deviceId: 2,
          actionType: 'power',
          powerState: false,
        },
      ],
    }),

    setEnabled: vi.fn().mockResolvedValue({
      id: 1,
      name: 'Turn off light at night',
      enabled: false,
    }),

    delete: vi.fn().mockResolvedValue({
      success: true,
    }),

    runNow: vi.fn().mockResolvedValue({
      automation: {
        id: 1,
        name: 'Turn off light at night',
      },
      updatedDevices: [],
    }),
  };

  // JOBS SERVICE MOCK
  const jobsServiceMock = {
    addDeviceOfflineAlert: vi.fn().mockResolvedValue({
      message: 'Device offline alert queued successfully',
    }),
  };

  // SIMULATOR SERVICE MOCK
  const simulatorServiceMock = {
    startSimulation: vi.fn().mockResolvedValue({
      message: 'Simulation started',
    }),

    stopSimulation: vi.fn().mockResolvedValue({
      message: 'Simulation stopped',
    }),

    getSimulationStatus: vi.fn().mockResolvedValue({
      running: true,
    }),
  };

  // JWT SERVICE MOCK
  const jwtServiceMock = {
    verifyAsync: vi.fn().mockResolvedValue({
      sub: 1,
      email: 'test@example.com',
    }),
  };

  // CREATE TEST APPLICATION
  beforeAll(async () => {
    const moduleFixture: TestingModule =
      await Test.createTestingModule({
        controllers: [
          AuthController,
          DevicesController,
          TelemetryController,
          AutomationsController,
          JobsController,
          SimulatorController,
        ],

        providers: [
          {
            provide: AuthService,
            useValue: authServiceMock,
          },
          {
            provide: DevicesService,
            useValue: devicesServiceMock,
          },
          {
            provide: TelemetryService,
            useValue: telemetryServiceMock,
          },
          {
            provide: AutomationsService,
            useValue: automationsServiceMock,
          },
          {
            provide: JobsService,
            useValue: jobsServiceMock,
          },
          {
            provide: SimulatorService,
            useValue: simulatorServiceMock,
          },
          {
            provide: JwtService,
            useValue: jwtServiceMock,
          },
        ],
      }).compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  // ==========================================
  // AUTHENTICATION TESTS
  // ==========================================

  it('POST /auth/signup should register a user', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/signup')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password123!',
      })
      .expect(201);

    expect(response.body).toEqual({
      message: 'Signup successful',
    });

    expect(authServiceMock.signup).toHaveBeenCalled();
  });

  it('POST /auth/signup should reject an invalid email', async () => {
    const callsBefore = authServiceMock.signup.mock.calls.length;

    await request(app.getHttpServer())
      .post('/auth/signup')
      .send({
        name: 'Test User',
        email: 'invalid-email',
        password: 'Password123!',
      })
      .expect(400);

    expect(authServiceMock.signup).toHaveBeenCalledTimes(callsBefore);
  });

  it('POST /auth/signup should reject a short password', async () => {
    const callsBefore = authServiceMock.signup.mock.calls.length;

    await request(app.getHttpServer())
      .post('/auth/signup')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'short',
      })
      .expect(400);

    expect(authServiceMock.signup).toHaveBeenCalledTimes(callsBefore);
  });

  it('POST /auth/signup should reject unknown properties', async () => {
    const callsBefore = authServiceMock.signup.mock.calls.length;

    await request(app.getHttpServer())
      .post('/auth/signup')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password123!',
        isAdmin: true,
      })
      .expect(400);

    expect(authServiceMock.signup).toHaveBeenCalledTimes(callsBefore);
  });
  // ==========================================
  // DEVICES API TESTS
  // ==========================================

  it('GET /devices should return devices for authenticated users', async () => {
    const response = await request(app.getHttpServer())
      .get('/devices')
      .set('Authorization', 'Bearer test-token')
      .expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0].name).toBe('Temperature Sensor');

    expect(devicesServiceMock.getDevices).toHaveBeenCalledWith(1);
  });

  it('GET /devices should reject unauthenticated requests', async () => {
    await request(app.getHttpServer())
      .get('/devices')
      .expect(401);
  });

  it('POST /devices should create a device', async () => {
    const deviceData = {
      name: 'Humidity Sensor',
      location: 'Lalitpur',
      status: 'online',
    };

    const response = await request(app.getHttpServer())
      .post('/devices')
      .set('Authorization', 'Bearer test-token')
      .send(deviceData)
      .expect(201);

    expect(response.body.name).toBe('Humidity Sensor');

    expect(devicesServiceMock.createDevice).toHaveBeenCalled();
  });

  it('POST /devices should reject unauthenticated requests', async () => {
    await request(app.getHttpServer())
      .post('/devices')
      .send({
        name: 'Humidity Sensor',
        location: 'Lalitpur',
        status: 'online',
      })
      .expect(401);
  });

  it('PATCH /devices/1 should update a device', async () => {
    const response = await request(app.getHttpServer())
      .patch('/devices/1')
      .set('Authorization', 'Bearer test-token')
      .send({
        location: 'Bhaktapur',
      })
      .expect(200);

    expect(response.body.location).toBe('Bhaktapur');

    expect(devicesServiceMock.updateDevice).toHaveBeenCalled();
  });

  it('PATCH /devices/1 should reject unauthenticated requests', async () => {
    await request(app.getHttpServer())
      .patch('/devices/1')
      .send({
        location: 'Bhaktapur',
      })
      .expect(401);
  });

  it('DELETE /devices/1 should delete a device', async () => {
    const response = await request(app.getHttpServer())
      .delete('/devices/1')
      .set('Authorization', 'Bearer test-token')
      .expect(200);

    expect(response.body.name).toBe('Temperature Sensor');

    expect(devicesServiceMock.deleteDevice).toHaveBeenCalled();
  });

  it('DELETE /devices/1 should reject unauthenticated requests', async () => {
    await request(app.getHttpServer())
      .delete('/devices/1')
      .expect(401);
  });

  // ==========================================
  // TELEMETRY API TESTS
  // ==========================================

  it('GET /telemetry should return telemetry', async () => {
    const response = await request(app.getHttpServer())
      .get('/telemetry')
      .set('Authorization', 'Bearer test-token')
      .expect(200);

    expect(response.body).toEqual([]);
  });

  it('GET /telemetry should reject unauthenticated requests', async () => {
    await request(app.getHttpServer())
      .get('/telemetry')
      .expect(401);
  });

  it('POST /telemetry should create telemetry', async () => {
    const response = await request(app.getHttpServer())
      .post('/telemetry')
      .set('Authorization', 'Bearer test-token')
      .send({
        deviceId: 2,
        temperature: 28.5,
        humidity: 65,
      })
      .expect(201);

    expect(response.body.temperature).toBe(28.5);
    expect(response.body.humidity).toBe(65);

    expect(
      telemetryServiceMock.createTelemetryForUser,
    ).toHaveBeenCalled();
  });

  it('POST /telemetry should reject unauthenticated requests', async () => {
    await request(app.getHttpServer())
      .post('/telemetry')
      .send({
        deviceId: 2,
        temperature: 28.5,
        humidity: 65,
      })
      .expect(401);
  });

  // ==========================================
  // AUTOMATIONS API TESTS
  // ==========================================

  it('GET /automations should return automations', async () => {
    const response = await request(app.getHttpServer())
      .get('/automations')
      .set('Authorization', 'Bearer test-token')
      .expect(200);

    expect(response.body).toEqual([]);

    expect(automationsServiceMock.list).toHaveBeenCalledWith(1);
  });

  it('GET /automations should reject unauthenticated requests', async () => {
    await request(app.getHttpServer())
      .get('/automations')
      .expect(401);
  });

  it('POST /automations should create an automation', async () => {
    const automationData = {
      name: 'Turn off light at night',
      triggerType: 'schedule',
      scheduleTime: '22:00',
      timeZone: 'Asia/Kathmandu',
      actions: [
        {
          deviceId: 2,
          actionType: 'power',
          powerState: false,
        },
      ],
    };

    const response = await request(app.getHttpServer())
      .post('/automations')
      .set('Authorization', 'Bearer test-token')
      .send(automationData)
      .expect(201);

    expect(response.body.name).toBe('Turn off light at night');

    expect(automationsServiceMock.create).toHaveBeenCalledWith(
      1,
      automationData,
    );
  });

  it('POST /automations should reject unauthenticated requests', async () => {
    await request(app.getHttpServer())
      .post('/automations')
      .send({
        name: 'Test automation',
        triggerType: 'schedule',
        scheduleTime: '22:00',
        timeZone: 'Asia/Kathmandu',
        actions: [],
      })
      .expect(401);
  });

  it('PATCH /automations/1 should update enabled status', async () => {
    const response = await request(app.getHttpServer())
      .patch('/automations/1')
      .set('Authorization', 'Bearer test-token')
      .send({
        enabled: false,
      })
      .expect(200);

    expect(response.body.enabled).toBe(false);

    expect(automationsServiceMock.setEnabled).toHaveBeenCalledWith(
      1,
      1,
      false,
    );
  });

  it('PATCH /automations/1 should reject unauthenticated requests', async () => {
    await request(app.getHttpServer())
      .patch('/automations/1')
      .send({
        enabled: false,
      })
      .expect(401);
  });

  it('DELETE /automations/1 should delete an automation', async () => {
    const response = await request(app.getHttpServer())
      .delete('/automations/1')
      .set('Authorization', 'Bearer test-token')
      .expect(200);

    expect(response.body).toEqual({
      success: true,
    });

    expect(automationsServiceMock.delete).toHaveBeenCalledWith(
      1,
      1,
    );
  });

  it('DELETE /automations/1 should reject unauthenticated requests', async () => {
    await request(app.getHttpServer())
      .delete('/automations/1')
      .expect(401);
  });

  it('POST /automations/1/run should execute an automation', async () => {
    const response = await request(app.getHttpServer())
      .post('/automations/1/run')
      .set('Authorization', 'Bearer test-token')
      .expect(201);

    expect(response.body.automation.id).toBe(1);

    expect(automationsServiceMock.runNow).toHaveBeenCalledWith(
      1,
      1,
    );
  });

  it('POST /automations/1/run should reject unauthenticated requests', async () => {
    await request(app.getHttpServer())
      .post('/automations/1/run')
      .expect(401);
  });

  // ==========================================
  // JOBS API TESTS
  // ==========================================

  it('POST /jobs/test-alert should queue an offline alert', async () => {
    const response = await request(app.getHttpServer())
      .post('/jobs/test-alert')
      .send({
        deviceId: 1,
        deviceName: 'Temperature Sensor',
      })
      .expect(201);

    expect(response.body).toEqual({
      message: 'Device offline alert queued successfully',
    });

    expect(
      jobsServiceMock.addDeviceOfflineAlert,
    ).toHaveBeenCalledWith(
      1,
      'Temperature Sensor',
    );
  });

  // ==========================================
  // SIMULATOR API TESTS
  // ==========================================

  it('POST /simulator/start should start simulation', async () => {
    const response = await request(app.getHttpServer())
      .post('/simulator/start')
      .expect(201);

    expect(response.body).toEqual({
      message: 'Simulation started',
    });

    expect(
      simulatorServiceMock.startSimulation,
    ).toHaveBeenCalled();
  });

  it('POST /simulator/stop should stop simulation', async () => {
    const response = await request(app.getHttpServer())
      .post('/simulator/stop')
      .expect(201);

    expect(response.body).toEqual({
      message: 'Simulation stopped',
    });

    expect(
      simulatorServiceMock.stopSimulation,
    ).toHaveBeenCalled();
  });

  it('GET /simulator/status should return simulation status', async () => {
    const response = await request(app.getHttpServer())
      .get('/simulator/status')
      .expect(200);

    expect(response.body).toEqual({
      running: true,
    });

    expect(
      simulatorServiceMock.getSimulationStatus,
    ).toHaveBeenCalled();
  });
});
