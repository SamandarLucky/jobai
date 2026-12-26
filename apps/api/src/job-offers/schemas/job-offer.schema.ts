import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import type { JobAnalysis } from '@job-offer-ai/shared';
import { User } from '../../users/schemas/user.schema.js';

export type JobOfferDocument = HydratedDocument<JobOffer>;

export enum JobOfferStatus {
  PENDING = 'pending',
  ANALYZING = 'analyzing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

@Schema({
  timestamps: true,
})
export class JobOffer {
  @Prop({
    required: true,
    trim: true,
  })
  title: string;

  @Prop({
    required: true,
    trim: true,
  })
  company: string;

  @Prop({
    required: true,
  })
  description: string;

  @Prop({ min: 0 })
  salary?: number;

  @Prop({ trim: true, maxlength: 10 })
  currency?: string;

  @Prop({ trim: true, maxlength: 100 })
  employmentType?: string;

  @Prop({
    trim: true,
  })
  sourceUrl?: string;

  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    required: true,
    index: true,
  })
  userId: Types.ObjectId;

  @Prop({
    type: String,
    enum: JobOfferStatus,
    default: JobOfferStatus.PENDING,
  })
  status: JobOfferStatus;

  @Prop({ type: MongooseSchema.Types.Mixed })
  analysis?: JobAnalysis;

  declare createdAt: Date;
  declare updatedAt: Date;
}

export const JobOfferSchema = SchemaFactory.createForClass(JobOffer);
