import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { NotFoundException } from '@nestjs/common';
import { UserProfileService } from './user-profile.service';
import {
  UserProfile,
  UserProfileDocument,
} from '../schemas/user-profile.schema';
import { CreateUserProfileDto } from '../dto/create-user-profile.dto';
import { UpdateUserProfileDto } from '../dto/update-user-profile.dto';

describe('UserProfileService', () => {
  let service: UserProfileService;
  let model: Model<UserProfileDocument>;

  const mockUserProfile = {
    id: 'user123',
    email: 'test@example.com',
    displayName: 'Test User',
    level: 1,
    experiencePoints: 0,
    totalPoints: 0,
    unlockedBadges: [],
    createdAt: new Date(),
    lastActiveAt: new Date(),
    preferences: {},
    save: jest.fn(),
  };

  const mockUserProfileModel = {
    new: jest.fn().mockResolvedValue(mockUserProfile),
    constructor: jest.fn().mockResolvedValue(mockUserProfile),
    find: jest.fn(),
    findOne: jest.fn(),
    findOneAndUpdate: jest.fn(),
    deleteOne: jest.fn(),
    create: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserProfileService,
        {
          provide: getModelToken(UserProfile.name),
          useValue: mockUserProfileModel,
        },
      ],
    }).compile();

    service = module.get<UserProfileService>(UserProfileService);
    model = module.get<Model<UserProfileDocument>>(
      getModelToken(UserProfile.name),
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a user profile', async () => {
      const createDto: CreateUserProfileDto = {
        id: 'user123',
        email: 'test@example.com',
        displayName: 'Test User',
      };

      mockUserProfileModel.create.mockResolvedValue(mockUserProfile);

      const result = await service.create(createDto);

      expect(result).toEqual(mockUserProfile);
      expect(mockUserProfileModel.create).toHaveBeenCalledWith({
        ...createDto,
        createdAt: expect.any(Date),
        lastActiveAt: expect.any(Date),
      });
    });
  });

  describe('findOne', () => {
    it('should return a user profile', async () => {
      mockUserProfileModel.findOne.mockResolvedValue(mockUserProfile);

      const result = await service.findOne('user123');

      expect(result).toEqual(mockUserProfile);
      expect(mockUserProfileModel.findOne).toHaveBeenCalledWith({
        id: 'user123',
      });
    });

    it('should throw NotFoundException if user profile not found', async () => {
      mockUserProfileModel.findOne.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a user profile', async () => {
      const updateDto: UpdateUserProfileDto = {
        displayName: 'Updated Name',
      };

      const updatedProfile = { ...mockUserProfile, ...updateDto };
      mockUserProfileModel.findOneAndUpdate.mockResolvedValue(updatedProfile);

      const result = await service.update('user123', updateDto);

      expect(result).toEqual(updatedProfile);
      expect(mockUserProfileModel.findOneAndUpdate).toHaveBeenCalledWith(
        { id: 'user123' },
        { ...updateDto, lastActiveAt: expect.any(Date) },
        { new: true },
      );
    });

    it('should throw NotFoundException if user profile not found', async () => {
      mockUserProfileModel.findOneAndUpdate.mockResolvedValue(null);

      await expect(
        service.update('nonexistent', { displayName: 'Test' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('addExperiencePoints', () => {
    it('should add experience points and update level', async () => {
      const userWithXP = { ...mockUserProfile, experiencePoints: 50 };
      const updatedUser = {
        ...userWithXP,
        experiencePoints: 150,
        totalPoints: 150,
        level: 2,
      };

      mockUserProfileModel.findOne.mockResolvedValue(userWithXP);
      mockUserProfileModel.findOneAndUpdate.mockResolvedValue(updatedUser);

      const result = await service.addExperiencePoints('user123', 100);

      expect(result.experiencePoints).toBe(150);
      expect(result.level).toBe(2);
    });
  });
});
