
import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AuthGuard } from './auth.guard.js';
import {
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { vi, beforeEach, describe, expect, it } from 'vitest';

describe('AuthGuard', () => {
  let guard: AuthGuard;

  const jwtService = {
    verifyAsync: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthGuard,
        {
          provide: JwtService,
          useValue: jwtService,
        },
      ],
    }).compile();

    guard = module.get<AuthGuard>(AuthGuard);
  });

  function createContext(authorization?: string): ExecutionContext {
    const request: any = {
      headers: {},
    };

    if (authorization !== undefined) {
      request.headers.authorization = authorization;
    }

    return {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
      request,
    } as unknown as ExecutionContext;
  }

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  it('should allow a request with a valid JWT', async () => {
    jwtService.verifyAsync.mockResolvedValue({
      sub: 1,
      email: 'unish@example.com',
    });

    const context = createContext('Bearer valid-token');

    const result = await guard.canActivate(context);

    expect(result).toBe(true);
    expect(jwtService.verifyAsync).toHaveBeenCalledWith('valid-token');

    const request = context.switchToHttp().getRequest();

    expect(request.user).toEqual({
      sub: 1,
      email: 'unish@example.com',
    });
  });

  it('should reject a request without a token', async () => {
    const context = createContext();

    await expect(
      guard.canActivate(context),
    ).rejects.toThrow(UnauthorizedException);

    expect(jwtService.verifyAsync).not.toHaveBeenCalled();
  });

  it('should reject an invalid JWT', async () => {
    jwtService.verifyAsync.mockRejectedValue(
      new Error('Invalid token'),
    );

    const context = createContext('Bearer invalid-token');

    await expect(
      guard.canActivate(context),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should reject an expired JWT', async () => {
    jwtService.verifyAsync.mockRejectedValue(
      new Error('jwt expired'),
    );

    const context = createContext('Bearer expired-token');

    await expect(
      guard.canActivate(context),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should reject a token with an invalid user ID', async () => {
    jwtService.verifyAsync.mockResolvedValue({
      sub: 0,
      email: 'unish@example.com',
    });

    const context = createContext('Bearer invalid-user-token');

    await expect(
      guard.canActivate(context),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should reject Basic authorization', async () => {
    const context = createContext('Basic some-token');

    await expect(
      guard.canActivate(context),
    ).rejects.toThrow(UnauthorizedException);

    expect(jwtService.verifyAsync).not.toHaveBeenCalled();
  });

  it('should reject an empty Bearer token', async () => {
    const context = createContext('Bearer ');

    await expect(
      guard.canActivate(context),
    ).rejects.toThrow(UnauthorizedException);

    expect(jwtService.verifyAsync).not.toHaveBeenCalled();
  });

  it('should reject a token without a subject', async () => {
    jwtService.verifyAsync.mockResolvedValue({
      email: 'unish@example.com',
    });

    const context = createContext('Bearer missing-sub-token');

    await expect(
      guard.canActivate(context),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should reject a negative user ID', async () => {
    jwtService.verifyAsync.mockResolvedValue({
      sub: -1,
      email: 'unish@example.com',
    });

    const context = createContext('Bearer negative-id-token');

    await expect(
      guard.canActivate(context),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should reject a non-integer user ID', async () => {
    jwtService.verifyAsync.mockResolvedValue({
      sub: 1.5,
      email: 'unish@example.com',
    });

    const context = createContext('Bearer decimal-id-token');

    await expect(
      guard.canActivate(context),
    ).rejects.toThrow(UnauthorizedException);
  });
});
