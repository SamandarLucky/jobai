import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import type {
  JobAnalysis,
  JobOffer as JobOfferResponse,
} from '@job-offer-ai/shared';
import { OpenAiService } from '../ai/openai.service.js';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.js';
import { CreateJobOfferDto } from './dto/create-job-offer.dto.js';
import { UpdateJobOfferDto } from './dto/update-job-offer.dto.js';
import {
  JobOffer,
  JobOfferDocument,
  JobOfferStatus,
} from './schemas/job-offer.schema.js';

@Injectable()
export class JobOffersService {
  constructor(
    @InjectModel(JobOffer.name)
    private readonly jobOfferModel: Model<JobOfferDocument>,
    private readonly openAiService: OpenAiService,
  ) {}

  async create(
    userId: string,
    input: CreateJobOfferDto,
  ): Promise<JobOfferResponse> {
    const jobOffer = await this.jobOfferModel.create({
      title: input.position,
      company: input.companyName,
      description: input.description,
      sourceUrl: input.sourceUrl,
      salary: input.salary,
      currency: input.currency,
      employmentType: input.employmentType,
      userId: new Types.ObjectId(userId),
      status: JobOfferStatus.PENDING,
    });

    return this.toResponse(jobOffer);
  }

  async findAll(currentUser: AuthenticatedUser): Promise<JobOfferResponse[]> {
    const filter =
      currentUser.role === 'admin'
        ? {}
        : { userId: new Types.ObjectId(currentUser.userId) };
    const offers = await this.jobOfferModel
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .exec();

    return offers.map((offer) => this.toResponse(offer));
  }

  async findOne(
    id: string,
    currentUser: AuthenticatedUser,
  ): Promise<JobOfferResponse> {
    const offer = await this.findAuthorized(id, currentUser);
    if (!offer) {
      throw new NotFoundException('Job offer not found');
    }

    return this.toResponse(offer);
  }

  async update(
    id: string,
    currentUser: AuthenticatedUser,
    input: UpdateJobOfferDto,
  ): Promise<JobOfferResponse> {
    const offer = await this.findAuthorized(id, currentUser);
    if (!offer) {
      throw new NotFoundException('Job offer not found');
    }

    if (input.position !== undefined) offer.title = input.position;
    if (input.companyName !== undefined) offer.company = input.companyName;
    if (input.description !== undefined) offer.description = input.description;
    if (input.sourceUrl !== undefined) offer.sourceUrl = input.sourceUrl;
    if (input.salary !== undefined) offer.salary = input.salary;
    if (input.currency !== undefined) offer.currency = input.currency;
    if (input.employmentType !== undefined) {
      offer.employmentType = input.employmentType;
    }

    const analysisInputsChanged =
      input.position !== undefined ||
      input.companyName !== undefined ||
      input.description !== undefined;
    if (analysisInputsChanged) {
      offer.analysis = undefined;
      offer.status = JobOfferStatus.PENDING;
    }

    await offer.save();
    return this.toResponse(offer);
  }

  async remove(id: string, currentUser: AuthenticatedUser): Promise<void> {
    const result = await this.jobOfferModel.findOneAndDelete(
      this.authorizedFilter(id, currentUser),
    );
    if (!result) {
      throw new NotFoundException('Job offer not found');
    }
  }

  async analyze(
    id: string,
    currentUser: AuthenticatedUser,
  ): Promise<JobOfferResponse> {
    const offer = await this.findAuthorized(id, currentUser);
    if (!offer) {
      throw new NotFoundException('Job offer not found');
    }

    offer.status = JobOfferStatus.ANALYZING;
    await offer.save();

    try {
      offer.analysis = await this.openAiService.analyzeJobOffer({
        title: offer.title,
        company: offer.company,
        description: offer.description,
      });
      offer.status = JobOfferStatus.COMPLETED;
    } catch (error: unknown) {
      offer.status = JobOfferStatus.FAILED;
      await offer.save();
      throw error;
    }

    await offer.save();
    return this.toResponse(offer);
  }

  analyzeText(input: {
    description: string;
    title?: string;
    company?: string;
  }): Promise<JobAnalysis> {
    return this.openAiService.analyzeJobOffer({
      title: input.title ?? 'Unspecified position',
      company: input.company ?? 'Unspecified company',
      description: input.description,
    });
  }

  private findAuthorized(
    id: string,
    currentUser: AuthenticatedUser,
  ): Promise<JobOfferDocument | null> {
    return this.jobOfferModel
      .findOne(this.authorizedFilter(id, currentUser))
      .exec();
  }

  private authorizedFilter(
    id: string,
    currentUser: AuthenticatedUser,
  ): Record<string, unknown> {
    const filter: Record<string, unknown> = { _id: new Types.ObjectId(id) };
    if (currentUser.role !== 'admin') {
      filter.userId = new Types.ObjectId(currentUser.userId);
    }
    return filter;
  }

  private toResponse(offer: JobOfferDocument): JobOfferResponse {
    return {
      _id: offer._id.toString(),
      companyName: offer.company,
      position: offer.title,
      description: offer.description,
      salary: offer.salary,
      currency: offer.currency,
      employmentType: offer.employmentType,
      sourceUrl: offer.sourceUrl,
      status: offer.status,
      analysis: offer.analysis,
      userId: offer.userId.toString(),
      createdAt: offer.createdAt?.toISOString(),
      updatedAt: offer.updatedAt?.toISOString(),
    };
  }
}
