
import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { AuthGuard } from './auth.guard.js';
import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('AuthController', () => {
  let controller: AuthController;

  const authService = {
    signup: vi.fn(),
    login: vi.fn(),
    updateProfile: vi.fn(),
    changePassword: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: authService,
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should call signup with the provided details', async () => {
    const expected = { message: 'Authentication successful.' };
    authService.signup.mockResolvedValue(expected);

    const result = await controller.signup({
      name: 'Unish',
      email: 'unish@example.com',
      password: 'password123',
    });

    expect(authService.signup).toHaveBeenCalledWith(
      'Unish',
      'unish@example.com',
      'password123',
    );
    expect(result).toEqual(expected);
  });

  it('should call login with the provided credentials', async () => {
    const expected = { accessToken: 'test-token' };
    authService.login.mockResolvedValue(expected);

    const result = await controller.login({
      email: 'unish@example.com',
      password: 'password123',
    });

    expect(authService.login).toHaveBeenCalledWith(
      'unish@example.com',
      'password123',
    );
    expect(result).toEqual(expected);
  });

  it('should update the authenticated user profile', async () => {
    const expected = { message: 'Profile updated successfully.' };
    authService.updateProfile.mockResolvedValue(expected);

    const result = await controller.updateProfile(
      { sub: 1, email: 'unish@example.com' },
      { name: 'Updated Name', email: 'updated@example.com' },
    );

    expect(authService.updateProfile).toHaveBeenCalledWith(
      1,
      'Updated Name',
      'updated@example.com',
    );
    expect(result).toEqual(expected);
  });

  it('should change the authenticated user password', async () => {
    const expected = { message: 'Password changed successfully.' };
    authService.changePassword.mockResolvedValue(expected);

    const result = await controller.changePassword(
      { sub: 1, email: 'unish@example.com' },
      {
        currentPassword: 'oldpassword',
        newPassword: 'newpassword123',
      },
    );

    expect(authService.changePassword).toHaveBeenCalledWith(
      1,
      'oldpassword',
      'newpassword123',
    );
    expect(result).toEqual(expected);
  });
});
