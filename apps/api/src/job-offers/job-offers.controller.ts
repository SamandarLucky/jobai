import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.js';
import { ParseMongoIdPipe } from '../common/pipes/parse-mongo-id.pipe.js';
import { AnalyzeTelegramDto } from './dto/analyze-telegram.dto.js';
import { CreateJobOfferDto } from './dto/create-job-offer.dto.js';
import { UpdateJobOfferDto } from './dto/update-job-offer.dto.js';
import { BotApiKeyGuard } from './guards/bot-api-key.guard.js';
import { JobOffersService } from './job-offers.service.js';

@Controller('job-offers')
export class JobOffersController {
  constructor(private readonly jobOffersService: JobOffersService) {}

  @Post('telegram/analyze')
  @UseGuards(BotApiKeyGuard)
  analyzeTelegramText(@Body() body: AnalyzeTelegramDto) {
    return this.jobOffersService.analyzeText(body);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Body() body: CreateJobOfferDto,
  ) {
    return this.jobOffersService.create(currentUser.userId, body);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(@CurrentUser() currentUser: AuthenticatedUser) {
    return this.jobOffersService.findAll(currentUser);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(
    @Param('id', ParseMongoIdPipe) id: string,
    @CurrentUser() currentUser: AuthenticatedUser,
  ) {
    return this.jobOffersService.findOne(id, currentUser);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id', ParseMongoIdPipe) id: string,
    @CurrentUser() currentUser: AuthenticatedUser,
    @Body() body: UpdateJobOfferDto,
  ) {
    return this.jobOffersService.update(id, currentUser, body);
  }

  @Post(':id/analyze')
  @UseGuards(JwtAuthGuard)
  analyze(
    @Param('id', ParseMongoIdPipe) id: string,
    @CurrentUser() currentUser: AuthenticatedUser,
  ) {
    return this.jobOffersService.analyze(id, currentUser);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('id', ParseMongoIdPipe) id: string,
    @CurrentUser() currentUser: AuthenticatedUser,
  ): Promise<void> {
    return this.jobOffersService.remove(id, currentUser);
  }
}
