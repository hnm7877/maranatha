import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type HabitDocument = Habit & Document;

export enum HabitFrequency {
  daily = 'daily',
  weekly = 'weekly',
  custom = 'custom',
}

export enum HabitCategory {
  health = 'health',
  fitness = 'fitness',
  learning = 'learning',
  productivity = 'productivity',
  mindfulness = 'mindfulness',
  social = 'social',
  finance = 'finance',
  other = 'other',
}

@Schema({ timestamps: true })
export class Habit {
  @Prop({ required: true, unique: true })
  id: string;

  @Prop({ required: true, index: true })
  userId: string;

  @Prop({ required: true })
  title: string;

  @Prop()
  description?: string;

  @Prop({ required: true, enum: HabitCategory, default: HabitCategory.other })
  category: HabitCategory;

  @Prop({ required: true })
  icon: string;

  @Prop({ required: true })
  color: number; // Stocké comme entier (couleur Flutter)

  @Prop({ required: true, enum: HabitFrequency, default: HabitFrequency.daily })
  frequency: HabitFrequency;

  @Prop({ type: [Number] })
  daysOfWeek?: number[]; // 0 = Dimanche, 6 = Samedi

  @Prop({
    type: {
      hour: { type: Number },
      minute: { type: Number },
    },
    _id: false,
  })
  reminderTime?: {
    hour: number;
    minute: number;
  };

  @Prop()
  durationMinutes?: number;

  @Prop({ type: Date, required: true, default: Date.now })
  createdAt: Date;

  @Prop({ type: Date, required: true, default: Date.now })
  updatedAt: Date;

  @Prop({ required: true, default: true })
  isActive: boolean;

  @Prop({ required: true, default: 0 })
  currentStreak: number;

  @Prop({ required: true, default: 0 })
  longestStreak: number;

  @Prop({ required: true, default: 0 })
  totalCompletions: number;

  @Prop({ type: Map, of: Boolean, default: {} })
  completions: Map<string, boolean>; // Clé: "YYYY-MM-DD", Valeur: boolean
}

export const HabitSchema = SchemaFactory.createForClass(Habit);
HabitSchema.index({ userId: 1, isActive: 1 });
HabitSchema.index({ userId: 1, createdAt: -1 });
