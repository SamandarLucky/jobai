import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'node:crypto';
import { Model } from 'mongoose';

import type { AuthResponse, PublicUser } from '@job-offer-ai/shared';
import { UsersService } from '../users/users.service.js';
import type { UserDocument } from '../users/schemas/user.schema.js';
import { RevokedToken } from './schemas/revoked-token.schema.js';

const BCRYPT_ROUNDS = 12;
const BCRYPT_MAX_BYTES = 72;

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    @InjectModel(RevokedToken.name)
    private readonly revokedTokenModel: Model<RevokedToken>,
  ) {}

  async register(
    fullName: string,
    email: string,
    password: string,
  ): Promise<AuthResponse> {
    if (Buffer.byteLength(password, 'utf8') > BCRYPT_MAX_BYTES) {
      throw new BadRequestException('Password is too long');
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = await this.usersService.createUser({
      fullName,
      email,
      passwordHash,
    });

    return this.issueAccessToken(user);
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const user = await this.usersService.findUserByEmailWithPassword(email);
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.issueAccessToken(user);
  }

  async logout(jti: string, expiresAt: number): Promise<void> {
    try {
      await this.revokedTokenModel.create({
        jti,
        expiresAt: new Date(expiresAt * 1000),
      });
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        return;
      }

      throw error;
    }
  }

  private async issueAccessToken(user: UserDocument): Promise<AuthResponse> {
    const publicUser = this.toPublicUser(user);
    const accessToken = await this.jwtService.signAsync(
      {
        sub: publicUser.id,
        email: publicUser.email,
        role: publicUser.role,
      },
      { jwtid: randomUUID() },
    );

    return { accessToken, user: publicUser };
  }

  private toPublicUser(user: UserDocument): PublicUser {
    return {
      id: user._id.toString(),
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt?.toISOString(),
    };
  }
}
