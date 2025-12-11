import { IsString, IsEnum, IsNumber, IsOptional, Min } from 'class-validator';
import { BadgeType } from '../schemas/badge.schema';

export class UpdateBadgeDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  icon?: string;

  @IsOptional()
  @IsEnum(BadgeType)
  type?: BadgeType;

  @IsOptional()
  @IsNumber()
  @Min(0)
  requiredValue?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  pointsReward?: number;

  @IsOptional()
  @IsString()
  color?: string;
}
