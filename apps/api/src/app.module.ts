
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { DatabaseModule } from './modules/database/database.module.js';
import { UsersModule } from './users/users.module.js';
import { JobOffersModule } from './job-offers/job-offers.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    DatabaseModule,
    UsersModule,
    JobOffersModule,
  ],
})
export class AppModule {}
