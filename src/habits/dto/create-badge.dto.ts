import { IsString, IsEnum, IsNumber, IsOptional, Min } from 'class-validator';
import { BadgeType } from '../schemas/badge.schema';

export class CreateBadgeDto {
  @IsString()
  id: string;

  @IsString()
  name: string;

  @IsString()
  description: string;

  @IsString()
  icon: string;

  @IsEnum(BadgeType)
  type: BadgeType;

  @IsNumber()
  @Min(0)
  requiredValue: number;

  @IsNumber()
  @Min(0)
  pointsReward: number;

  @IsOptional()
  @IsString()
  color?: string;
}
