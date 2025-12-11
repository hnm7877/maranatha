import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { NotFoundException } from '@nestjs/common';
import { HabitService } from './habit.service';
import {
  Habit,
  HabitDocument,
  HabitCategory,
  HabitFrequency,
} from '../schemas/habit.schema';
import { CreateHabitDto } from '../dto/create-habit.dto';
import { CompleteHabitDto } from '../dto/complete-habit.dto';

describe('HabitService', () => {
  let service: HabitService;
  let model: Model<HabitDocument>;

  const mockHabit = {
    id: 'habit123',
    userId: 'user123',
    title: 'Test Habit',
    category: HabitCategory.health,
    icon: '🏃',
    color: 0xff0000,
    frequency: HabitFrequency.daily,
    createdAt: new Date(),
    updatedAt: new Date(),
    isActive: true,
    currentStreak: 0,
    longestStreak: 0,
    totalCompletions: 0,
    completions: new Map<string, boolean>(),
    save: jest.fn(),
  };

  const mockHabitModel = {
    new: jest.fn().mockResolvedValue(mockHabit),
    constructor: jest.fn().mockResolvedValue(mockHabit),
    find: jest.fn(),
    findOne: jest.fn(),
    findOneAndUpdate: jest.fn(),
    deleteOne: jest.fn(),
    create: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HabitService,
        {
          provide: getModelToken(Habit.name),
          useValue: mockHabitModel,
        },
      ],
    }).compile();

    service = module.get<HabitService>(HabitService);
    model = module.get<Model<HabitDocument>>(getModelToken(Habit.name));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a habit', async () => {
      const createDto: CreateHabitDto = {
        id: 'habit123',
        userId: 'user123',
        title: 'Test Habit',
        category: HabitCategory.health,
        icon: '🏃',
        color: 0xff0000,
        frequency: HabitFrequency.daily,
      };

      mockHabitModel.create.mockResolvedValue(mockHabit);

      const result = await service.create(createDto);

      expect(result).toEqual(mockHabit);
      expect(mockHabitModel.create).toHaveBeenCalledWith({
        ...createDto,
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date),
      });
    });
  });

  describe('findOne', () => {
    it('should return a habit', async () => {
      mockHabitModel.findOne.mockResolvedValue(mockHabit);

      const result = await service.findOne('habit123');

      expect(result).toEqual(mockHabit);
      expect(mockHabitModel.findOne).toHaveBeenCalledWith({ id: 'habit123' });
    });

    it('should throw NotFoundException if habit not found', async () => {
      mockHabitModel.findOne.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('completeHabit', () => {
    it('should mark habit as completed for a date', async () => {
      const completeDto: CompleteHabitDto = {
        date: '2024-01-15',
      };

      const habitWithCompletions = {
        ...mockHabit,
        completions: new Map<string, boolean>(),
      };

      const updatedHabit = {
        ...habitWithCompletions,
        completions: new Map([['2024-01-15', true]]),
        totalCompletions: 1,
        currentStreak: 1,
        longestStreak: 1,
      };

      mockHabitModel.findOne.mockResolvedValue(habitWithCompletions);
      mockHabitModel.findOneAndUpdate.mockResolvedValue(updatedHabit);

      const result = await service.completeHabit('habit123', completeDto);

      expect(result.totalCompletions).toBe(1);
      expect(result.completions.get('2024-01-15')).toBe(true);
    });
  });
});
