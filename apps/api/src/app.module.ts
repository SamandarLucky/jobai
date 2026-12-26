import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { DatabaseModule } from './modules/database/database.module.js';
import { UsersModule } from './users/users.module.js';
import { JobOffersModule } from './job-offers/job-offers.module.js';
import { ObserveModule } from './observe.js';

@Module({
  imports: [
    ObserveModule.forRoot({ serviceId: 'ai-job-offer-api' }),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
    }),
    DatabaseModule,
    AuthModule,
    UsersModule,
    JobOffersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
