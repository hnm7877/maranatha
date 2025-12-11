import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserProfile, UserProfileSchema } from './schemas/user-profile.schema';
import { Habit, HabitSchema } from './schemas/habit.schema';
import { Badge, BadgeSchema } from './schemas/badge.schema';
import { UserProfileService } from './services/user-profile.service';
import { HabitService } from './services/habit.service';
import { BadgeService } from './services/badge.service';
import { UserProfileController } from './controllers/user-profile.controller';
import { HabitController } from './controllers/habit.controller';
import { BadgeController } from './controllers/badge.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: UserProfile.name, schema: UserProfileSchema },
      { name: Habit.name, schema: HabitSchema },
      { name: Badge.name, schema: BadgeSchema },
    ]),
  ],
  controllers: [UserProfileController, HabitController, BadgeController],
  providers: [UserProfileService, HabitService, BadgeService],
  exports: [UserProfileService, HabitService, BadgeService],
})
export class HabitsModule {}
