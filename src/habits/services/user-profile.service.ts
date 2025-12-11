import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  UserProfile,
  UserProfileDocument,
} from '../schemas/user-profile.schema';
import { CreateUserProfileDto } from '../dto/create-user-profile.dto';
import { UpdateUserProfileDto } from '../dto/update-user-profile.dto';

@Injectable()
export class UserProfileService {
  constructor(
    @InjectModel(UserProfile.name)
    private userProfileModel: Model<UserProfileDocument>,
  ) {}

  async create(
    createUserProfileDto: CreateUserProfileDto,
  ): Promise<UserProfile> {
    const userProfile = new this.userProfileModel({
      ...createUserProfileDto,
      createdAt: new Date(),
      lastActiveAt: new Date(),
    });
    return userProfile.save();
  }

  async findAll(
    page?: number,
    limit?: number,
  ): Promise<{
    data: UserProfile[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const pageNum = page || 1;
    const limitNum = limit || 10;
    const skip = (pageNum - 1) * limitNum;

    const [data, total] = await Promise.all([
      this.userProfileModel.find().skip(skip).limit(limitNum).exec(),
      this.userProfileModel.countDocuments().exec(),
    ]);

    return {
      data,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    };
  }

  async findOne(id: string): Promise<UserProfile> {
    const userProfile = await this.userProfileModel.findOne({ id }).exec();
    if (!userProfile) {
      throw new NotFoundException(`UserProfile with ID ${id} not found`);
    }
    return userProfile;
  }

  async findByEmail(email: string): Promise<UserProfile | null> {
    return this.userProfileModel.findOne({ email: email.toLowerCase() }).exec();
  }

  async update(
    id: string,
    updateUserProfileDto: UpdateUserProfileDto,
  ): Promise<UserProfile> {
    const updated = await this.userProfileModel
      .findOneAndUpdate(
        { id },
        { ...updateUserProfileDto, lastActiveAt: new Date() },
        { new: true },
      )
      .exec();
    if (!updated) {
      throw new NotFoundException(`UserProfile with ID ${id} not found`);
    }
    return updated;
  }

  async remove(id: string): Promise<void> {
    const result = await this.userProfileModel.deleteOne({ id }).exec();
    if (result.deletedCount === 0) {
      throw new NotFoundException(`UserProfile with ID ${id} not found`);
    }
  }

  async addExperiencePoints(id: string, points: number): Promise<UserProfile> {
    const userProfile = await this.findOne(id);
    const newExperiencePoints = userProfile.experiencePoints + points;
    const newTotalPoints = userProfile.totalPoints + points;

    // Calculer le niveau basé sur l'expérience (100 XP par niveau)
    const newLevel = Math.floor(newExperiencePoints / 100) + 1;

    return this.update(id, {
      experiencePoints: newExperiencePoints,
      totalPoints: newTotalPoints,
      level: newLevel,
    });
  }

  async unlockBadge(id: string, badgeId: string): Promise<UserProfile> {
    const userProfile = await this.findOne(id);
    if (!userProfile.unlockedBadges.includes(badgeId)) {
      return this.update(id, {
        unlockedBadges: [...userProfile.unlockedBadges, badgeId],
      });
    }
    return userProfile;
  }
}
