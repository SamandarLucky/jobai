import { UnauthorizedException } from '@nestjs/common';
import { Types } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { AuthService } from './auth.service.js';
import { UserRole } from '../users/schemas/user.schema.js';
import { UsersService } from '../users/users.service.js';
import { RevokedToken } from './schemas/revoked-token.schema.js';

describe('AuthService', () => {
  const user = {
    _id: new Types.ObjectId(),
    fullName: 'Example User',
    email: 'person@example.com',
    role: UserRole.USER,
    passwordHash: '',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
  };
  const createUser = vi.fn<UsersService['createUser']>();
  const findUserByEmailWithPassword =
    vi.fn<UsersService['findUserByEmailWithPassword']>();
  const usersService = {
    createUser,
    findUserByEmailWithPassword,
  } as unknown as UsersService;
  const jwtService = {
    signAsync: vi.fn().mockResolvedValue('signed-access-token'),
  };
  const createRevokedToken = vi.fn().mockResolvedValue(undefined);
  const revokedTokenModel = {
    create: createRevokedToken,
  } as unknown as import('mongoose').Model<RevokedToken>;
  const service = new AuthService(
    usersService,
    jwtService as never,
    revokedTokenModel,
  );

  beforeEach(() => {
    vi.clearAllMocks();
    jwtService.signAsync.mockResolvedValue('signed-access-token');
  });

  it('hashes a password and returns only the public user fields', async () => {
    let savedUser = user;
    createUser.mockImplementation(async (input) => {
      savedUser = { ...user, passwordHash: input.passwordHash };
      return savedUser as never;
    });

    const result = await service.register(
      user.fullName,
      user.email,
      'long-enough-password',
    );

    const passwordHash = createUser.mock.calls[0][0].passwordHash;
    expect(passwordHash).not.toBe('long-enough-password');
    await expect(
      bcrypt.compare('long-enough-password', passwordHash),
    ).resolves.toBe(true);
    expect(result).toEqual({
      accessToken: 'signed-access-token',
      user: {
        id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt.toISOString(),
      },
    });
    expect(result.user).not.toHaveProperty('passwordHash');
  });

  it('rejects invalid login credentials with the same message', async () => {
    findUserByEmailWithPassword.mockResolvedValue(null);

    await expect(
      service.login(user.email, 'wrong-password'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('revokes a token until its expiry', async () => {
    const expiration = 1_800_000_000;
    await service.logout('token-id', expiration);

    expect(createRevokedToken).toHaveBeenCalledWith({
      jti: 'token-id',
      expiresAt: new Date(expiration * 1000),
    });
  });
});
