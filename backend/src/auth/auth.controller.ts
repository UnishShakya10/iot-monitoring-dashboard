
import {
  Body,
  Controller,
  Post,
  Patch,
  UseGuards,
} from '@nestjs/common';

import { AuthService } from './auth.service.js';
import { AuthGuard } from './auth.guard.js';
import { CurrentUser } from './current-user.decorator.js';

interface AuthenticatedUser {
  sub: number;
  email: string;
}

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // Register
  @Post('signup')
  signup(
    @Body()
    body: {
      name: string;
      email: string;
      password: string;
    },
  ) {
    return this.authService.signup(
      body.name,
      body.email,
      body.password,
    );
  }

  // Login
  @Post('login')
  login(
    @Body()
    body: {
      email: string;
      password: string;
    },
  ) {
    return this.authService.login(body.email, body.password);
  }

  // Update profile
  @Patch('profile')
  @UseGuards(AuthGuard)
  updateProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body()
    body: {
      name: string;
      email: string;
    },
  ) {
    return this.authService.updateProfile(
      user.sub,
      body.name,
      body.email,
    );
  }

  // Change password
  @Patch('change-password')
  @UseGuards(AuthGuard)
  changePassword(
    @CurrentUser() user: AuthenticatedUser,
    @Body()
    body: {
      currentPassword: string;
      newPassword: string;
    },
  ) {
    return this.authService.changePassword(
      user.sub,
      body.currentPassword,
      body.newPassword,
    );
  }
}
