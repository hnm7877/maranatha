import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Badge, BadgeDocument } from '../schemas/badge.schema';
import { CreateBadgeDto } from '../dto/create-badge.dto';
import { UpdateBadgeDto } from '../dto/update-badge.dto';

@Injectable()
export class BadgeService {
  constructor(
    @InjectModel(Badge.name) private badgeModel: Model<BadgeDocument>,
  ) {}

  async create(createBadgeDto: CreateBadgeDto): Promise<Badge> {
    const badge = new this.badgeModel(createBadgeDto);
    return badge.save();
  }

  async findAll(
    page?: number,
    limit?: number,
  ): Promise<{
    data: Badge[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const pageNum = page || 1;
    const limitNum = limit || 10;
    const skip = (pageNum - 1) * limitNum;

    const [data, total] = await Promise.all([
      this.badgeModel.find().skip(skip).limit(limitNum).exec(),
      this.badgeModel.countDocuments().exec(),
    ]);

    return {
      data,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    };
  }

  async findOne(id: string): Promise<Badge> {
    const badge = await this.badgeModel.findOne({ id }).exec();
    if (!badge) {
      throw new NotFoundException(`Badge with ID ${id} not found`);
    }
    return badge;
  }

  async findByType(
    type: string,
    page?: number,
    limit?: number,
  ): Promise<{
    data: Badge[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const pageNum = page || 1;
    const limitNum = limit || 10;
    const skip = (pageNum - 1) * limitNum;

    const [data, total] = await Promise.all([
      this.badgeModel.find({ type }).skip(skip).limit(limitNum).exec(),
      this.badgeModel.countDocuments({ type }).exec(),
    ]);

    return {
      data,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    };
  }

  async update(id: string, updateBadgeDto: UpdateBadgeDto): Promise<Badge> {
    const updated = await this.badgeModel
      .findOneAndUpdate({ id }, updateBadgeDto, { new: true })
      .exec();
    if (!updated) {
      throw new NotFoundException(`Badge with ID ${id} not found`);
    }
    return updated;
  }

  async remove(id: string): Promise<void> {
    const result = await this.badgeModel.deleteOne({ id }).exec();
    if (result.deletedCount === 0) {
      throw new NotFoundException(`Badge with ID ${id} not found`);
    }
  }

  async initializeDefaultBadges(): Promise<void> {
    const defaultBadges = [
      {
        id: 'streak_3',
        name: 'Débutant',
        description: 'Maintenez une série de 3 jours',
        icon: '🔥',
        type: 'streak',
        requiredValue: 3,
        pointsReward: 50,
        color: '0xFFFF6B6B',
      },
      {
        id: 'streak_7',
        name: 'Déterminé',
        description: 'Maintenez une série de 7 jours',
        icon: '🔥',
        type: 'streak',
        requiredValue: 7,
        pointsReward: 100,
        color: '0xFFFF8E53',
      },
      {
        id: 'streak_30',
        name: 'Champion',
        description: 'Maintenez une série de 30 jours',
        icon: '🔥',
        type: 'streak',
        requiredValue: 30,
        pointsReward: 500,
        color: '0xFFFF6B6B',
      },
      {
        id: 'streak_100',
        name: 'Légende',
        description: 'Maintenez une série de 100 jours',
        icon: '👑',
        type: 'streak',
        requiredValue: 100,
        pointsReward: 2000,
        color: '0xFFFFD93D',
      },
      {
        id: 'completion_10',
        name: 'Premiers Pas',
        description: 'Complétez 10 habitudes',
        icon: '🎯',
        type: 'completion',
        requiredValue: 10,
        pointsReward: 25,
        color: '0xFF6BCF7F',
      },
      {
        id: 'completion_50',
        name: 'Persévérant',
        description: 'Complétez 50 habitudes',
        icon: '⭐',
        type: 'completion',
        requiredValue: 50,
        pointsReward: 100,
        color: '0xFF4ECDC4',
      },
      {
        id: 'completion_100',
        name: 'Expert',
        description: 'Complétez 100 habitudes',
        icon: '🏆',
        type: 'completion',
        requiredValue: 100,
        pointsReward: 250,
        color: '0xFF95E1D3',
      },
      {
        id: 'completion_500',
        name: 'Maître',
        description: 'Complétez 500 habitudes',
        icon: '💎',
        type: 'completion',
        requiredValue: 500,
        pointsReward: 1000,
        color: '0xFFAA96DA',
      },
      {
        id: 'milestone_5_habits',
        name: 'Collectionneur',
        description: 'Créez 5 habitudes',
        icon: '📚',
        type: 'milestone',
        requiredValue: 5,
        pointsReward: 50,
        color: '0xFFA8E6CF',
      },
      {
        id: 'milestone_10_habits',
        name: 'Architecte',
        description: 'Créez 10 habitudes',
        icon: '🏗️',
        type: 'milestone',
        requiredValue: 10,
        pointsReward: 150,
        color: '0xFFDDA0DD',
      },
      {
        id: 'early_bird',
        name: 'Lève-tôt',
        description: 'Complétez une habitude avant 6h du matin',
        icon: '🌅',
        type: 'special',
        requiredValue: 1,
        pointsReward: 75,
        color: '0xFFFFD93D',
      },
      {
        id: 'night_owl',
        name: 'Oiseau de Nuit',
        description: 'Complétez une habitude après 22h',
        icon: '🦉',
        type: 'special',
        requiredValue: 1,
        pointsReward: 75,
        color: '0xFF6C5CE7',
      },
    ];

    for (const badgeData of defaultBadges) {
      await this.badgeModel.findOneAndUpdate({ id: badgeData.id }, badgeData, {
        upsert: true,
        new: true,
      });
    }
  }
}
