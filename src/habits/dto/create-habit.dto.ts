import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  IsArray,
  IsBoolean,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { HabitCategory, HabitFrequency } from '../schemas/habit.schema';

class ReminderTimeDto {
  @IsNumber()
  @Min(0)
  hour: number;

  @IsNumber()
  @Min(0)
  minute: number;
}

export class CreateHabitDto {
  @IsString()
  id: string;

  @IsString()
  userId: string;

  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(HabitCategory)
  category: HabitCategory;

  @IsString()
  icon: string;

  @IsNumber()
  color: number;

  @IsEnum(HabitFrequency)
  frequency: HabitFrequency;

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  daysOfWeek?: number[];

  @IsOptional()
  @ValidateNested()
  @Type(() => ReminderTimeDto)
  reminderTime?: ReminderTimeDto;

  @IsOptional()
  @IsNumber()
  @Min(1)
  durationMinutes?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
