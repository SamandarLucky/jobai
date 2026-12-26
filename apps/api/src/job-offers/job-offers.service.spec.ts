import { Model, Types } from 'mongoose';

import { OpenAiService } from '../ai/openai.service.js';
import { AuthenticatedUser } from '../auth/types/authenticated-user.js';
import { UserRole } from '../users/schemas/user.schema.js';
import { CreateJobOfferDto } from './dto/create-job-offer.dto.js';
import {
  JobOfferDocument,
  JobOfferStatus,
} from './schemas/job-offer.schema.js';
import { JobOffersService } from './job-offers.service.js';

describe('JobOffersService', () => {
  const userId = new Types.ObjectId();
  const jobOffer = {
    _id: new Types.ObjectId(),
    title: 'Backend Engineer',
    company: 'Example Company',
    description: 'A role for building reliable backend services.',
    userId,
    status: JobOfferStatus.PENDING,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  } as JobOfferDocument;
  const create = vi.fn();
  const find = vi.fn();
  const findOne = vi.fn();
  const findOneAndDelete = vi.fn();
  const jobOfferModel = {
    create,
    find,
    findOne,
    findOneAndDelete,
  } as unknown as Model<JobOfferDocument>;
  const analyzeJobOffer = vi.fn();
  const service = new JobOffersService(jobOfferModel, {
    analyzeJobOffer,
  } as unknown as OpenAiService);
  const user: AuthenticatedUser = {
    userId: userId.toString(),
    email: 'user@example.com',
    role: UserRole.USER,
    jti: 'token-id',
    exp: 1_800_000_000,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('maps the shared offer input onto the existing Mongoose field names', async () => {
    create.mockResolvedValue(jobOffer);
    const input: CreateJobOfferDto = {
      position: 'Backend Engineer',
      companyName: 'Example Company',
      description: 'A role for building reliable backend services.',
    };

    const result = await service.create(user.userId, input);

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        title: input.position,
        company: input.companyName,
        userId: new Types.ObjectId(user.userId),
        status: JobOfferStatus.PENDING,
      }),
    );
    expect(result.position).toBe(input.position);
    expect(result.companyName).toBe(input.companyName);
  });

  it('scopes non-admin offer listings to the authenticated user', async () => {
    const query = {
      sort: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      exec: vi.fn().mockResolvedValue([jobOffer]),
    };
    find.mockReturnValue(query);

    await service.findAll(user);

    expect(find).toHaveBeenCalledWith({
      userId: new Types.ObjectId(user.userId),
    });
    expect(query.sort).toHaveBeenCalledWith({ createdAt: -1 });
    expect(query.limit).toHaveBeenCalledWith(100);
  });

  it('delegates Telegram analysis without persisting the result', async () => {
    const analysis = {
      summary: 'Summary',
      responsibilities: [],
      requirements: [],
      risks: [],
      recommendations: [],
      score: 70,
    };
    analyzeJobOffer.mockResolvedValue(analysis);

    await expect(
      service.analyzeText({ description: 'A job description.' }),
    ).resolves.toBe(analysis);
    expect(analyzeJobOffer).toHaveBeenCalledWith({
      title: 'Unspecified position',
      company: 'Unspecified company',
      description: 'A job description.',
    });
  });
});
