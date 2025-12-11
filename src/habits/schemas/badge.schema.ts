import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type BadgeDocument = Badge & Document;

export enum BadgeType {
  streak = 'streak',
  completion = 'completion',
  milestone = 'milestone',
  special = 'special',
}

@Schema()
export class Badge {
  @Prop({ required: true, unique: true })
  id: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  icon: string;

  @Prop({ required: true, enum: BadgeType })
  type: BadgeType;

  @Prop({ required: true })
  requiredValue: number; // Ex: 7 jours de série, 100 complétions

  @Prop({ required: true })
  pointsReward: number;

  @Prop()
  color?: string;
}

export const BadgeSchema = SchemaFactory.createForClass(Badge);
BadgeSchema.index({ type: 1, requiredValue: 1 });
