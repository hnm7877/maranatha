import { IsDateString } from 'class-validator';

export class CompleteHabitDto {
  @IsDateString()
  date: string; // Format: "YYYY-MM-DD"
}
