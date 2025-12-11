import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Habit, HabitDocument } from '../schemas/habit.schema';
import { CreateHabitDto } from '../dto/create-habit.dto';
import { UpdateHabitDto } from '../dto/update-habit.dto';
import { CompleteHabitDto } from '../dto/complete-habit.dto';

@Injectable()
export class HabitService {
  constructor(
    @InjectModel(Habit.name) private habitModel: Model<HabitDocument>,
  ) {}

  async create(createHabitDto: CreateHabitDto): Promise<Habit> {
    const habit = new this.habitModel({
      ...createHabitDto,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    return habit.save();
  }

  async findAll(
    userId?: string,
    page?: number,
    limit?: number,
  ): Promise<{
    data: Habit[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const query = userId ? { userId } : {};
    const pageNum = page || 1;
    const limitNum = limit || 10;
    const skip = (pageNum - 1) * limitNum;

    const [data, total] = await Promise.all([
      this.habitModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .exec(),
      this.habitModel.countDocuments(query).exec(),
    ]);

    return {
      data,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    };
  }

  async findOne(id: string): Promise<Habit> {
    const habit = await this.habitModel.findOne({ id }).exec();
    if (!habit) {
      throw new NotFoundException(`Habit with ID ${id} not found`);
    }
    return habit;
  }

  async findByUserId(
    userId: string,
    isActive?: boolean,
    page?: number,
    limit?: number,
  ): Promise<{
    data: Habit[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const query: any = { userId };
    if (isActive !== undefined) {
      query.isActive = isActive;
    }
    const pageNum = page || 1;
    const limitNum = limit || 10;
    const skip = (pageNum - 1) * limitNum;

    const [data, total] = await Promise.all([
      this.habitModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .exec(),
      this.habitModel.countDocuments(query).exec(),
    ]);

    return {
      data,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    };
  }

  async update(id: string, updateHabitDto: UpdateHabitDto): Promise<Habit> {
    const updated = await this.habitModel
      .findOneAndUpdate(
        { id },
        { ...updateHabitDto, updatedAt: new Date() },
        { new: true },
      )
      .exec();
    if (!updated) {
      throw new NotFoundException(`Habit with ID ${id} not found`);
    }
    return updated;
  }

  async remove(id: string): Promise<void> {
    const result = await this.habitModel.deleteOne({ id }).exec();
    if (result.deletedCount === 0) {
      throw new NotFoundException(`Habit with ID ${id} not found`);
    }
  }

  async completeHabit(
    id: string,
    completeHabitDto: CompleteHabitDto,
  ): Promise<Habit> {
    const habit = await this.findOne(id);
    const dateKey = completeHabitDto.date; // Format: "YYYY-MM-DD"

    // Vérifier si déjà complété
    if (habit.completions.get(dateKey) === true) {
      return habit;
    }

    // Marquer comme complété
    habit.completions.set(dateKey, true);
    const newTotalCompletions = habit.totalCompletions + 1;

    // Calculer la série (streak)
    const { currentStreak, longestStreak } = this.calculateStreak(
      habit.completions,
      dateKey,
    );

    const updated = await this.habitModel
      .findOneAndUpdate(
        { id },
        {
          completions: habit.completions,
          totalCompletions: newTotalCompletions,
          currentStreak,
          longestStreak: Math.max(habit.longestStreak, longestStreak),
          updatedAt: new Date(),
        },
        { new: true },
      )
      .exec();

    return updated!;
  }

  async uncompleteHabit(id: string, date: string): Promise<Habit> {
    const habit = await this.findOne(id);

    if (habit.completions.get(date) !== true) {
      return habit;
    }

    habit.completions.set(date, false);
    const newTotalCompletions = Math.max(0, habit.totalCompletions - 1);

    // Recalculer la série
    const { currentStreak } = this.calculateStreak(habit.completions, date);

    const updated = await this.habitModel
      .findOneAndUpdate(
        { id },
        {
          completions: habit.completions,
          totalCompletions: newTotalCompletions,
          currentStreak,
          updatedAt: new Date(),
        },
        { new: true },
      )
      .exec();

    return updated!;
  }

  private calculateStreak(
    completions: Map<string, boolean>,
    currentDate: string,
  ): { currentStreak: number; longestStreak: number } {
    const dates = Array.from(completions.entries())
      .filter(([_, completed]) => completed === true)
      .map(([date, _]) => date)
      .sort()
      .reverse();

    if (dates.length === 0) {
      return { currentStreak: 0, longestStreak: 0 };
    }

    // Calculer la série actuelle (jours consécutifs depuis aujourd'hui)
    let currentStreak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < dates.length; i++) {
      const date = new Date(dates[i] + 'T00:00:00');
      const expectedDate = new Date(today);
      expectedDate.setDate(today.getDate() - i);

      if (date.getTime() === expectedDate.getTime()) {
        currentStreak++;
      } else {
        break;
      }
    }

    // Calculer la plus longue série
    let longestStreak = 1;
    let tempStreak = 1;

    for (let i = 1; i < dates.length; i++) {
      const prevDate = new Date(dates[i - 1] + 'T00:00:00');
      const currDate = new Date(dates[i] + 'T00:00:00');
      const diffDays = Math.floor(
        (prevDate.getTime() - currDate.getTime()) / (1000 * 60 * 60 * 24),
      );

      if (diffDays === 1) {
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else {
        tempStreak = 1;
      }
    }

    return { currentStreak, longestStreak };
  }

  async getCompletionRate(id: string): Promise<number> {
    const habit = await this.findOne(id);
    if (habit.totalCompletions === 0) return 0.0;

    const daysSinceCreation = Math.floor(
      (new Date().getTime() - habit.createdAt.getTime()) /
        (1000 * 60 * 60 * 24),
    );
    if (daysSinceCreation === 0) return 0.0;

    return Math.min(1.0, habit.totalCompletions / daysSinceCreation);
  }
}
