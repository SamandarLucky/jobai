import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  JobOffer,
  JobOfferSchema,
} from './schemas/job-offer.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: JobOffer.name,
        schema: JobOfferSchema,
      },
    ]),
  ],
  exports: [MongooseModule],
})
export class JobOffersModule {}