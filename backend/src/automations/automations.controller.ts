import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { AutomationsService } from './automations.service.js';
import type { CreateAutomationInput } from './automations.service.js';

interface AuthenticatedUser {
  sub: number;
  email: string;
}

@Controller('automations')
@UseGuards(AuthGuard)
export class AutomationsController {
  constructor(private readonly automationsService: AutomationsService) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.automationsService.list(user.sub);
  }

  @Post()
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: CreateAutomationInput,
  ) {
    return this.automationsService.create(user.sub, body);
  }

  @Patch(':id')
  setEnabled(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: { enabled: boolean },
  ) {
    return this.automationsService.setEnabled(id, user.sub, body.enabled);
  }

  @Delete(':id')
  delete(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.automationsService.delete(id, user.sub);
  }

  @Post(':id/run')
  runNow(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.automationsService.runNow(id, user.sub);
  }
}
