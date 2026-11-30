import { afterEach, describe, expect, it, vi } from 'vitest';
import { DevicesService } from '../devices/devices.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { AutomationsService } from './automations.service.js';

interface TestRule {
  id: number;
  userId: number;
  triggerType: string;
  sourceDeviceId?: number;
  threshold?: number;
  lastConditionMet?: boolean;
  scheduleTime?: string;
  timeZone?: string;
  lastScheduledDate?: string | null;
  enabled: boolean;
  actions: {
    deviceId: number;
    actionType: string;
    powerState: boolean | null;
    value: number | null;
    stringValue: string | null;
  }[];
}

function createService(
  rule: TestRule,
  initialTemperature: number,
) {
  let roomTemperature = initialTemperature;
  const prisma = {
    automation: {
      findMany: vi.fn().mockResolvedValue([rule]),
      findFirst: vi.fn().mockResolvedValue(rule),
      update: vi.fn().mockImplementation(({ data }: { data: Partial<TestRule> }) => {
        Object.assign(rule, data);
        return Promise.resolve(rule);
      }),
    },
    device: {
      findFirst: vi.fn().mockImplementation(() =>
        Promise.resolve({ roomTemperature, roomHumidity: 40 }),
      ),
    },
  };
  const devicesService = {
    updateDevice: vi.fn().mockResolvedValue({ id: 2, isOn: true }),
  };
  const service = new AutomationsService(
    prisma as unknown as PrismaService,
    devicesService as unknown as DevicesService,
  );
  const evaluateRules = (service as unknown as {
    evaluateRules: () => Promise<void>;
  }).evaluateRules.bind(service);

  return {
    service,
    prisma,
    devicesService,
    evaluateRules,
    setTemperature: (temperature: number) => {
      roomTemperature = temperature;
    },
  };
}

function thresholdRule(): TestRule {
  return {
    id: 1,
    userId: 7,
    triggerType: 'temperature',
    sourceDeviceId: 3,
    threshold: 30,
    lastConditionMet: false,
    enabled: true,
    actions: [{
      deviceId: 2,
      actionType: 'power',
      powerState: true,
      value: null,
      stringValue: null,
    }],
  };
}

describe('AutomationsService', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('runs threshold actions only when the condition crosses above the threshold', async () => {
    const { devicesService, evaluateRules, setTemperature } = createService(
      thresholdRule(),
      31,
    );

    await evaluateRules();
    await evaluateRules();
    expect(devicesService.updateDevice).toHaveBeenCalledTimes(1);

    setTemperature(28);
    await evaluateRules();
    expect(devicesService.updateDevice).toHaveBeenCalledTimes(1);

    setTemperature(31);
    await evaluateRules();
    expect(devicesService.updateDevice).toHaveBeenCalledTimes(2);
  });

  it('runs actions manually even when the threshold condition is false', async () => {
    const rule = thresholdRule();
    const { service, devicesService } = createService(rule, 25);

    await service.runNow(rule.id, rule.userId);

    expect(devicesService.updateDevice).toHaveBeenCalledWith(
      2,
      7,
      { isOn: true },
    );
  });

  it('runs a daily schedule once per local date', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-30T18:00:00.000Z'));

    const rule = {
      id: 4,
      userId: 7,
      triggerType: 'schedule',
      scheduleTime: '18:00',
      timeZone: 'UTC',
      lastScheduledDate: null,
      enabled: true,
      actions: [{
        deviceId: 2,
        actionType: 'power',
        powerState: true,
        value: null,
        stringValue: null,
      }],
    };
    const { devicesService, evaluateRules } = createService(rule, 25);

    await evaluateRules();
    await evaluateRules();

    expect(devicesService.updateDevice).toHaveBeenCalledTimes(1);
    expect(rule.lastScheduledDate).toBe('2026-11-30');
  });
});
