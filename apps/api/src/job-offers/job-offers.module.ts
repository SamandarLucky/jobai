import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AiModule } from '../ai/ai.module.js';
import { JobOffer, JobOfferSchema } from './schemas/job-offer.schema.js';
import { BotApiKeyGuard } from './guards/bot-api-key.guard.js';
import { JobOffersController } from './job-offers.controller.js';
import { JobOffersService } from './job-offers.service.js';

@Module({
  imports: [
    AiModule,
    MongooseModule.forFeature([
      {
        name: JobOffer.name,
        schema: JobOfferSchema,
      },
    ]),
  ],
  controllers: [JobOffersController],
  providers: [JobOffersService, BotApiKeyGuard],
  exports: [JobOffersService, MongooseModule],
})
export class JobOffersModule {}
