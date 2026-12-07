
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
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
}

export const JobOfferSchema =
  SchemaFactory.createForClass(JobOffer);
