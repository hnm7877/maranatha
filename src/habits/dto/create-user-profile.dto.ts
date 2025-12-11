import {
  IsEmail,
  IsString,
  IsOptional,
  IsNumber,
  IsArray,
  IsObject,
  Min,
} from 'class-validator';

export class CreateUserProfileDto {
  @IsString()
  id: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  displayName?: string;

  @IsOptional()
  @IsString()
  photoUrl?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  level?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  experiencePoints?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  totalPoints?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  unlockedBadges?: string[];

  @IsOptional()
  @IsObject()
  preferences?: Record<string, any>;
}
