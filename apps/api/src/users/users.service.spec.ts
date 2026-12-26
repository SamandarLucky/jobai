import { ConflictException } from '@nestjs/common';
import { Model } from 'mongoose';

import { UserDocument } from './schemas/user.schema.js';
import { UsersService } from './users.service.js';

describe('UsersService', () => {
  const user = { email: 'person@example.com' } as UserDocument;
  const create = vi.fn();
  const findOne = vi.fn();
  const findById = vi.fn();
  const model = { create, findOne, findById } as unknown as Model<UserDocument>;
  const service = new UsersService(model);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a user with the provided hash and returns the saved document', async () => {
    create.mockResolvedValue(user);
    const userData = {
      fullName: 'Example User',
      email: 'person@example.com',
      passwordHash: 'bcrypt-hash',
    };

    await expect(service.createUser(userData)).resolves.toBe(user);
    expect(create).toHaveBeenCalledWith(userData);
  });

  it('turns a duplicate email index error into a conflict', async () => {
    create.mockRejectedValue({ code: 11000 });

    await expect(
      service.createUser({
        fullName: 'Example User',
        email: 'person@example.com',
        passwordHash: 'bcrypt-hash',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('looks up a user by email', async () => {
    const query = { exec: vi.fn().mockResolvedValue(user) };
    findOne.mockReturnValue(query);

    await expect(service.findUserByEmail('person@example.com')).resolves.toBe(
      user,
    );
    expect(findOne).toHaveBeenCalledWith({ email: 'person@example.com' });
  });

  it('explicitly selects the password hash for credential verification', async () => {
    const query = {
      select: vi.fn().mockReturnThis(),
      exec: vi.fn().mockResolvedValue(user),
    };
    findOne.mockReturnValue(query);

    await service.findUserByEmailWithPassword('person@example.com');

    expect(query.select).toHaveBeenCalledWith('+passwordHash');
  });

  it('looks up a user by id', async () => {
    const query = { exec: vi.fn().mockResolvedValue(user) };
    findById.mockReturnValue(query);

    await expect(
      service.findUserById('507f1f77bcf86cd799439011'),
    ).resolves.toBe(user);
    expect(findById).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
  });
});
