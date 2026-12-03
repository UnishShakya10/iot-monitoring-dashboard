
import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { JwtService } from '@nestjs/jwt';
import {
  BadRequestException,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { hash, compare } from 'bcryptjs';
import { Prisma } from '../../generated/prisma/client.js';
import { vi, beforeEach, describe, expect, it } from 'vitest';

vi.mock('bcryptjs', () => ({
  hash: vi.fn(),
  compare: vi.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;

  const prisma = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  };

  const jwtService = {
    signAsync: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
        {
          provide: JwtService,
          useValue: jwtService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // SIGNUP TESTS

  it('should register a user, hash the password, and return a JWT', async () => {
    vi.mocked(hash).mockResolvedValue('hashed-password' as never);
    prisma.user.findUnique.mockResolvedValue(null);

    prisma.user.create.mockResolvedValue({
      id: 1,
      name: 'Unish',
      email: 'unish@example.com',
    });

    jwtService.signAsync.mockResolvedValue('test-jwt-token');

    const result = await service.signup(
      ' Unish ',
      ' UNISH@EXAMPLE.COM ',
      'password123',
    );

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'unish@example.com' },
    });

    expect(hash).toHaveBeenCalledWith('password123', 12);

    expect(prisma.user.create).toHaveBeenCalledWith({
      data: {
        name: 'Unish',
        email: 'unish@example.com',
        passwordHash: 'hashed-password',
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    expect(jwtService.signAsync).toHaveBeenCalledWith({
      sub: 1,
      email: 'unish@example.com',
    });

    expect(result).toEqual({
      message: 'Authentication successful.',
      accessToken: 'test-jwt-token',
      user: {
        id: 1,
        name: 'Unish',
        email: 'unish@example.com',
      },
    });
  });

  it('should reject signup when the email already exists', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      email: 'unish@example.com',
    });

    await expect(
      service.signup('Unish', 'unish@example.com', 'password123'),
    ).rejects.toThrow(ConflictException);

    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('should reject signup with a short password', async () => {
    await expect(
      service.signup('Unish', 'unish@example.com', 'short'),
    ).rejects.toThrow(BadRequestException);

    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  // LOGIN TESTS

  it('should log in a user with correct credentials', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      name: 'Unish',
      email: 'unish@example.com',
      passwordHash: 'hashed-password',
    });

    vi.mocked(compare).mockResolvedValue(true as never);
    jwtService.signAsync.mockResolvedValue('login-jwt-token');

    const result = await service.login(
      ' UNISH@EXAMPLE.COM ',
      'password123',
    );

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'unish@example.com' },
    });

    expect(compare).toHaveBeenCalledWith(
      'password123',
      'hashed-password',
    );

    expect(jwtService.signAsync).toHaveBeenCalledWith({
      sub: 1,
      email: 'unish@example.com',
    });

    expect(result).toEqual({
      message: 'Authentication successful.',
      accessToken: 'login-jwt-token',
      user: {
        id: 1,
        name: 'Unish',
        email: 'unish@example.com',
      },
    });
  });

  it('should reject login with an incorrect password', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      name: 'Unish',
      email: 'unish@example.com',
      passwordHash: 'hashed-password',
    });

    vi.mocked(compare).mockResolvedValue(false as never);

    await expect(
      service.login('unish@example.com', 'wrongpassword'),
    ).rejects.toThrow(UnauthorizedException);

    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });

  it('should reject login when the email does not exist', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(
      service.login('unknown@example.com', 'password123'),
    ).rejects.toThrow(UnauthorizedException);

    expect(compare).not.toHaveBeenCalled();
  });

  // PROFILE UPDATE TESTS

  it('should update a user profile successfully', async () => {
    prisma.user.findUnique
      .mockResolvedValueOnce({ id: 1 })
      .mockResolvedValueOnce(null);

    prisma.user.update.mockResolvedValue({
      id: 1,
      name: 'Updated Unish',
      email: 'updated@example.com',
    });

    const result = await service.updateProfile(
      1,
      'Updated Unish',
      'UPDATED@EXAMPLE.COM',
    );

    expect(prisma.user.findUnique).toHaveBeenNthCalledWith(1, {
      where: { id: 1 },
      select: { id: true },
    });

    expect(prisma.user.findUnique).toHaveBeenNthCalledWith(2, {
      where: { email: 'updated@example.com' },
    });

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: {
        name: 'Updated Unish',
        email: 'updated@example.com',
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    expect(result.user).toEqual({
      id: 1,
      name: 'Updated Unish',
      email: 'updated@example.com',
    });
  });

  it('should reject profile update when another user has the email', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 2,
      email: 'taken@example.com',
    });

    await expect(
      service.updateProfile(1, 'Unish', 'taken@example.com'),
    ).rejects.toThrow(ConflictException);

    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('should reject profile update when the user does not exist', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(
      service.updateProfile(999, 'Unish', 'unish@example.com'),
    ).rejects.toThrow(NotFoundException);

    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  // CHANGE PASSWORD TESTS

  it('should change the password successfully', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      passwordHash: 'old-hashed-password',
    });

    vi.mocked(compare).mockResolvedValue(true as never);
    vi.mocked(hash).mockResolvedValue('new-hashed-password' as never);

    prisma.user.update.mockResolvedValue({
      id: 1,
    });

    const result = await service.changePassword(
      1,
      'oldpassword',
      'newpassword123',
    );

    expect(compare).toHaveBeenCalledWith(
      'oldpassword',
      'old-hashed-password',
    );

    expect(hash).toHaveBeenCalledWith('newpassword123', 12);

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: {
        passwordHash: 'new-hashed-password',
      },
    });

    expect(result).toBeDefined();
  });

  it('should reject password change with an incorrect current password', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      passwordHash: 'old-hashed-password',
    });

    vi.mocked(compare).mockResolvedValue(false as never);

    await expect(
      service.changePassword(1, 'wrongpassword', 'newpassword123'),
    ).rejects.toThrow(UnauthorizedException);

    expect(prisma.user.update).not.toHaveBeenCalled();
    expect(hash).not.toHaveBeenCalled();
  });

  it('should reject password change with a short new password', async () => {
    await expect(
      service.changePassword(1, 'oldpassword', 'short'),
    ).rejects.toThrow(BadRequestException);

    expect(prisma.user.findUnique).not.toHaveBeenCalled();
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('should reject password change when the user does not exist', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(
      service.changePassword(999, 'oldpassword', 'newpassword123'),
    ).rejects.toThrow(NotFoundException);

    expect(compare).not.toHaveBeenCalled();
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  // PRISMA DATABASE ERROR TESTS

  it('should reject signup when the database reports a duplicate email', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    vi.mocked(hash).mockResolvedValue('hashed-password' as never);

    const error = new Prisma.PrismaClientKnownRequestError(
      'Unique constraint failed',
      {
        code: 'P2002',
        clientVersion: 'test',
      },
    );

    prisma.user.create.mockRejectedValue(error);

    await expect(
      service.signup('Unish', 'unish@example.com', 'password123'),
    ).rejects.toThrow(ConflictException);
  });

  it('should reject profile update when the database reports a duplicate email', async () => {
    prisma.user.findUnique
      .mockResolvedValueOnce({ id: 1 })
      .mockResolvedValueOnce(null);

    const error = new Prisma.PrismaClientKnownRequestError(
      'Unique constraint failed',
      {
        code: 'P2002',
        clientVersion: 'test',
      },
    );

    prisma.user.update.mockRejectedValue(error);

    await expect(
      service.updateProfile(1, 'Unish', 'taken@example.com'),
    ).rejects.toThrow(ConflictException);
  });

  it('should reject profile update when the user is deleted during the update', async () => {
    prisma.user.findUnique
      .mockResolvedValueOnce({ id: 1 })
      .mockResolvedValueOnce(null);

    const error = new Prisma.PrismaClientKnownRequestError(
      'Record not found',
      {
        code: 'P2025',
        clientVersion: 'test',
      },
    );

    prisma.user.update.mockRejectedValue(error);

    await expect(
      service.updateProfile(1, 'Unish', 'unish@example.com'),
    ).rejects.toThrow(NotFoundException);
  });
});
