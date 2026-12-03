
import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { hash, compare } from 'bcryptjs';
import { Prisma } from '../../generated/prisma/client.js';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  // Register a new user
  async signup(name: string, email: string, password: string) {
    if (
      !name?.trim() ||
      !email?.trim() ||
      !password ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      throw new BadRequestException(
        'Please provide a valid name, email, and password.',
      );
    }

    if (password.length < 8) {
      throw new BadRequestException(
        'Password must be at least 8 characters long.',
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      throw new ConflictException(
        'An account with this email already exists.',
      );
    }

    const passwordHash = await hash(password, 12);

    try {
      const user = await this.prisma.user.create({
        data: {
          name: name.trim(),
          email: normalizedEmail,
          passwordHash,
        },
        select: {
          id: true,
          name: true,
          email: true,
        },
      });

      return this.createAuthResponse(user);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'An account with this email already exists.',
        );
      }

      throw error;
    }
  }

  // Log in an existing user
  async login(email: string, password: string) {
    if (!email?.trim() || !password) {
      throw new BadRequestException(
        'Email and password are required.',
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || !(await compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    return this.createAuthResponse({
      id: user.id,
      name: user.name,
      email: user.email,
    });
  }

  // Update the logged-in user's profile
  async updateProfile(userId: number, name: string, email: string) {
    if (!name?.trim() || !email?.trim()) {
      throw new BadRequestException(
        'Name and email are required.',
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      throw new BadRequestException('Please provide a valid email.');
    }

    const userExists = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!userExists) {
      throw new NotFoundException('User account not found.');
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser && existingUser.id !== userId) {
      throw new ConflictException(
        'This email address is already in use.',
      );
    }

    try {
      const user = await this.prisma.user.update({
        where: { id: userId },
        data: {
          name: name.trim(),
          email: normalizedEmail,
        },
        select: {
          id: true,
          name: true,
          email: true,
        },
      });

      return {
        message: 'Profile updated successfully.',
        user,
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError
      ) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            'This email address is already in use.',
          );
        }

        if (error.code === 'P2025') {
          throw new NotFoundException('User account not found.');
        }
      }

      throw error;
    }
  }

  // Change the logged-in user's password
  async changePassword(
    userId: number,
    currentPassword: string,
    newPassword: string,
  ) {
    if (!currentPassword || !newPassword) {
      throw new BadRequestException(
        'Current password and new password are required.',
      );
    }

    if (newPassword.length < 8) {
      throw new BadRequestException(
        'New password must be at least 8 characters long.',
      );
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User account not found.');
    }

    const passwordMatches = await compare(
      currentPassword,
      user.passwordHash,
    );

    if (!passwordMatches) {
      throw new UnauthorizedException(
        'Your current password is incorrect.',
      );
    }

    if (currentPassword === newPassword) {
      throw new BadRequestException(
        'Your new password must be different from your current password.',
      );
    }

    const passwordHash = await hash(newPassword, 12);

    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    return {
      message: 'Password changed successfully.',
    };
  }

  // Generate JWT and return safe user details
  private async createAuthResponse(user: {
    id: number;
    name: string;
    email: string;
  }) {
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
    });

    return {
      message: 'Authentication successful.',
      accessToken,
      user,
    };
  }
}
