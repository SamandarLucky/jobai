import { IsString, MaxLength, MinLength } from 'class-validator';

export class AnalyzeTelegramDto {
  @IsString()
  @MinLength(20)
  @MaxLength(30000)
  description: string;
}
