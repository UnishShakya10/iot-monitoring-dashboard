import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { DevicesService, Device } from '../devices/devices.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

type TriggerType = 'schedule' | 'temperature' | 'humidity';
type ActionType =
  | 'power'
  | 'brightness'
  | 'position'
  | 'targetTemperature'
  | 'mode'
  | 'fanSpeed';

export interface AutomationActionInput {
  deviceId: number;
  actionType: ActionType;
  powerState?: boolean;
  value?: number;
  stringValue?: string;
}

export interface CreateAutomationInput {
  name: string;
  triggerType: TriggerType;
  scheduleTime?: string;
  timeZone?: string;
  sourceDeviceId?: number;
  threshold?: number;
  actions: AutomationActionInput[];
}

const automationInclude = {
  actions: {
    include: {
      device: {
        select: { id: true, name: true, type: true },
      },
    },
  },
  sourceDevice: {
    select: { id: true, name: true, type: true },
  },
} as const;

@Injectable()
export class AutomationsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(AutomationsService.name);
  private interval: ReturnType<typeof setInterval> | null = null;
  private evaluating = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly devicesService: DevicesService,
  ) {}

  onModuleInit() {
    this.interval = setInterval(() => {
      void this.evaluateRules();
    }, 15_000);
    void this.evaluateRules();
  }

  onModuleDestroy() {
    if (this.interval) clearInterval(this.interval);
  }

  list(userId: number) {
    return this.prisma.automation.findMany({
      where: { userId },
      include: automationInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(userId: number, input: CreateAutomationInput) {
    this.validateName(input.name);
    await this.validateTrigger(userId, input);
    await this.validateActions(userId, input.actions);

    return this.prisma.automation.create({
      data: {
        name: input.name.trim(),
        triggerType: input.triggerType,
        scheduleTime: input.scheduleTime ?? null,
        timeZone: input.timeZone ?? null,
        sourceDeviceId: input.sourceDeviceId ?? null,
        threshold: input.threshold ?? null,
        userId,
        actions: {
          create: input.actions.map((action) => ({
            deviceId: action.deviceId,
            actionType: action.actionType,
            powerState: action.powerState ?? null,
            value: action.value ?? null,
            stringValue: action.stringValue ?? null,
          })),
        },
      },
      include: automationInclude,
    });
  }

  async setEnabled(id: number, userId: number, enabled: boolean) {
    if (typeof enabled !== 'boolean') {
      throw new BadRequestException('Enabled must be true or false.');
    }

    const result = await this.prisma.automation.updateMany({
      where: { id, userId },
      data: { enabled, lastConditionMet: false },
    });
    if (result.count === 0) {
      throw new NotFoundException('Automation not found.');
    }

    return this.prisma.automation.findFirstOrThrow({
      where: { id, userId },
      include: automationInclude,
    });
  }

  async delete(id: number, userId: number) {
    const result = await this.prisma.automation.deleteMany({
      where: { id, userId },
    });
    if (result.count === 0) {
      throw new NotFoundException('Automation not found.');
    }

    return { success: true };
  }

  async runNow(id: number, userId: number) {
    const automation = await this.prisma.automation.findFirst({
      where: { id, userId },
      include: automationInclude,
    });
    if (!automation) {
      throw new NotFoundException('Automation not found.');
    }
    if (automation.actions.length === 0) {
      throw new BadRequestException('This automation has no available device actions.');
    }

    const updatedDevices = await this.applyActions(
      userId,
      automation.actions,
    );
    const conditionMet = await this.isThresholdMet(automation);

    const updatedAutomation = await this.prisma.automation.update({
      where: { id },
      data: {
        lastTriggeredAt: new Date(),
        ...(conditionMet === null ? {} : { lastConditionMet: conditionMet }),
      },
      include: automationInclude,
    });

    return { automation: updatedAutomation, updatedDevices };
  }

  private validateName(name: string) {
    if (typeof name !== 'string' || name.trim().length === 0 || name.length > 80) {
      throw new BadRequestException('Automation name must be between 1 and 80 characters.');
    }
  }

  private async validateTrigger(userId: number, input: CreateAutomationInput) {
    if (!['schedule', 'temperature', 'humidity'].includes(input.triggerType)) {
      throw new BadRequestException('Choose a supported automation trigger.');
    }

    if (input.triggerType === 'schedule') {
      if (!input.scheduleTime || !/^([01]\d|2[0-3]):[0-5]\d$/.test(input.scheduleTime)) {
        throw new BadRequestException('Choose a valid daily run time.');
      }
      if (!input.timeZone) {
        throw new BadRequestException('A timezone is required for scheduled automations.');
      }
      try {
        new Intl.DateTimeFormat('en', { timeZone: input.timeZone });
      } catch {
        throw new BadRequestException('Choose a valid timezone.');
      }
      return;
    }

    if (!Number.isInteger(input.sourceDeviceId) || typeof input.threshold !== 'number' || !Number.isFinite(input.threshold)) {
      throw new BadRequestException('Choose an AC room source and a valid threshold.');
    }
    const source = await this.prisma.device.findFirst({
      where: { id: input.sourceDeviceId, userId, type: 'ac' },
      select: { id: true },
    });
    if (!source) {
      throw new BadRequestException('Choose an available AC as the room-reading source.');
    }
    if (input.triggerType === 'temperature' && (input.threshold! < -20 || input.threshold! > 60)) {
      throw new BadRequestException('Temperature threshold must be between -20 and 60°C.');
    }
    if (input.triggerType === 'humidity' && (input.threshold! < 0 || input.threshold! > 100)) {
      throw new BadRequestException('Humidity threshold must be between 0 and 100%.');
    }
  }

  private async validateActions(userId: number, actions: AutomationActionInput[]) {
    if (!Array.isArray(actions) || actions.length === 0 || actions.length > 20) {
      throw new BadRequestException('Choose between 1 and 20 device actions.');
    }

    const deviceIds = [...new Set(actions.map((action) => action.deviceId))];
    const actionKeys = actions.map((action) => `${action.deviceId}:${action.actionType}`);
    if (
      deviceIds.some((id) => !Number.isInteger(id)) ||
      new Set(actionKeys).size !== actionKeys.length
    ) {
      throw new BadRequestException('Each action must have a valid device and unique control.');
    }

    const devices = await this.prisma.device.findMany({
      where: { id: { in: deviceIds }, userId },
      select: { id: true, type: true },
    });
    if (devices.length !== deviceIds.length) {
      throw new BadRequestException('One or more selected devices are unavailable.');
    }

    const deviceTypes = new Map(devices.map((device) => [device.id, device.type]));
    for (const action of actions) {
      const type = deviceTypes.get(action.deviceId);
      if (action.actionType === 'power') {
        if (!['ac', 'light'].includes(type ?? '') || typeof action.powerState !== 'boolean') {
          throw new BadRequestException('Power actions require an AC or light and an on/off value.');
        }
      } else if (action.actionType === 'position') {
        if (type !== 'shade' || !Number.isInteger(action.value) || action.value! < 0 || action.value! > 100) {
          throw new BadRequestException('Shade position must be a whole number between 0 and 100.');
        }
      } else if (action.actionType === 'brightness') {
        if (type !== 'light' || !Number.isInteger(action.value) || action.value! < 0 || action.value! > 100) {
          throw new BadRequestException('Light brightness must be a whole number between 0 and 100.');
        }
      } else if (action.actionType === 'targetTemperature') {
        if (type !== 'ac' || !Number.isFinite(action.value) || action.value! < 16 || action.value! > 30) {
          throw new BadRequestException('AC target temperature must be between 16 and 30°C.');
        }
      } else if (action.actionType === 'mode') {
        if (type !== 'ac' || !['cool', 'dry', 'fan', 'auto'].includes(action.stringValue ?? '')) {
          throw new BadRequestException('Choose a supported AC operating mode.');
        }
      } else if (action.actionType === 'fanSpeed') {
        if (type !== 'ac' || !['low', 'medium', 'high', 'auto'].includes(action.stringValue ?? '')) {
          throw new BadRequestException('Choose a supported AC fan speed.');
        }
      } else {
        throw new BadRequestException('Choose a supported device action.');
      }
    }
  }

  private async evaluateRules() {
    if (this.evaluating) return;
    this.evaluating = true;

    try {
      const rules = await this.prisma.automation.findMany({
        where: { enabled: true },
        include: automationInclude,
      });

      for (const rule of rules) {
        try {
          if (rule.actions.length === 0) continue;
          if (rule.triggerType === 'schedule') {
            await this.evaluateSchedule(rule);
          } else if (rule.triggerType === 'temperature' || rule.triggerType === 'humidity') {
            await this.evaluateThreshold(rule);
          }
        } catch (error) {
          this.logger.error(
            `Automation ${rule.id} could not be evaluated.`,
            error instanceof Error ? error.stack : String(error),
          );
        }
      }
    } catch (error) {
      this.logger.error(
        'Could not load automations for evaluation.',
        error instanceof Error ? error.stack : String(error),
      );
    } finally {
      this.evaluating = false;
    }
  }

  private async evaluateSchedule(automation: {
    id: number;
    userId: number;
    scheduleTime: string | null;
    timeZone: string | null;
    lastScheduledDate: string | null;
    actions: { deviceId: number; actionType: string; powerState: boolean | null; value: number | null; stringValue: string | null }[];
  }) {
    if (!automation.scheduleTime || !automation.timeZone) return;

    const now = new Date();
    const local = this.getLocalDateTime(now, automation.timeZone);
    if (local.time < automation.scheduleTime || local.date === automation.lastScheduledDate) {
      return;
    }

    await this.applyActions(automation.userId, automation.actions);
    await this.prisma.automation.update({
      where: { id: automation.id },
      data: {
        lastScheduledDate: local.date,
        lastTriggeredAt: now,
      },
    });
  }

  private async evaluateThreshold(automation: {
    id: number;
    userId: number;
    triggerType: string;
    sourceDeviceId: number | null;
    threshold: number | null;
    lastConditionMet: boolean;
    actions: { deviceId: number; actionType: string; powerState: boolean | null; value: number | null; stringValue: string | null }[];
  }) {
    const conditionMet = await this.isThresholdMet(automation);
    if (conditionMet === null) return;

    if (!conditionMet) {
      if (automation.lastConditionMet) {
        await this.prisma.automation.update({
          where: { id: automation.id },
          data: { lastConditionMet: false },
        });
      }
      return;
    }

    if (automation.lastConditionMet) return;
    await this.applyActions(automation.userId, automation.actions);
    await this.prisma.automation.update({
      where: { id: automation.id },
      data: { lastConditionMet: true, lastTriggeredAt: new Date() },
    });
  }

  private async isThresholdMet(automation: {
    userId: number;
    triggerType: string;
    sourceDeviceId: number | null;
    threshold: number | null;
  }): Promise<boolean | null> {
    if (!automation.sourceDeviceId || automation.threshold === null) return null;

    const source = await this.prisma.device.findFirst({
      where: { id: automation.sourceDeviceId, userId: automation.userId },
      select: { roomTemperature: true, roomHumidity: true },
    });
    if (!source) return null;

    const reading = automation.triggerType === 'temperature'
      ? source.roomTemperature
      : source.roomHumidity;
    return reading === null ? null : reading > automation.threshold;
  }

  private async applyActions(
    userId: number,
    actions: { deviceId: number; actionType: string; powerState: boolean | null; value: number | null; stringValue: string | null }[],
  ): Promise<Device[]> {
    const updatedDevices: Device[] = [];

    for (const action of actions) {
      let data: Partial<Omit<Device, 'id'>>;
      if (action.actionType === 'power' && action.powerState !== null) {
        data = { isOn: action.powerState };
      } else if (action.actionType === 'position' && action.value !== null) {
        data = { position: action.value };
      } else if (action.actionType === 'brightness' && action.value !== null) {
        data = { brightness: action.value };
      } else if (action.actionType === 'targetTemperature' && action.value !== null) {
        data = { targetTemperature: action.value };
      } else if (action.actionType === 'mode' && action.stringValue !== null) {
        data = { mode: action.stringValue };
      } else if (action.actionType === 'fanSpeed' && action.stringValue !== null) {
        data = { fanSpeed: action.stringValue };
      } else {
        throw new BadRequestException('An automation action has invalid values.');
      }

      updatedDevices.push(
        await this.devicesService.updateDevice(action.deviceId, userId, data),
      );
    }

    return updatedDevices;
  }

  private getLocalDateTime(date: Date, timeZone: string) {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(date);
    const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));

    return {
      date: `${values.year}-${values.month}-${values.day}`,
      time: `${values.hour}:${values.minute}`,
    };
  }
}
