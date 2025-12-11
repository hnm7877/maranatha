import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type UserProfileDocument = UserProfile & Document;

@Schema({ timestamps: true })
export class UserProfile {
  @Prop({ required: true, unique: true })
  id: string; // Firebase UID ou ID personnalisé

  @Prop({ required: true, unique: true, lowercase: true })
  email: string;

  @Prop()
  displayName?: string;

  @Prop()
  photoUrl?: string;

  @Prop({ required: true, default: 1 })
  level: number;

  @Prop({ required: true, default: 0 })
  experiencePoints: number;

  @Prop({ required: true, default: 0 })
  totalPoints: number;

  @Prop({ type: [String], default: [] })
  unlockedBadges: string[];

  @Prop({ type: Date, required: true, default: Date.now })
  createdAt: Date;

  @Prop({ type: Date, required: true, default: Date.now })
  lastActiveAt: Date;

  @Prop({ type: Map, of: MongooseSchema.Types.Mixed, default: {} })
  preferences: Map<string, any>;
}

export const UserProfileSchema = SchemaFactory.createForClass(UserProfile);
UserProfileSchema.index({ email: 1 });
UserProfileSchema.index({ id: 1 });
