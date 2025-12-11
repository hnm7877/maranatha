import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { NotFoundException } from '@nestjs/common';
import { BadgeService } from './badge.service';
import { Badge, BadgeDocument, BadgeType } from '../schemas/badge.schema';
import { CreateBadgeDto } from '../dto/create-badge.dto';

describe('BadgeService', () => {
  let service: BadgeService;
  let model: Model<BadgeDocument>;

  const mockBadge = {
    id: 'badge123',
    name: 'Test Badge',
    description: 'Test Description',
    icon: '🏆',
    type: BadgeType.streak,
    requiredValue: 7,
    pointsReward: 100,
    save: jest.fn(),
  };

  const mockBadgeModel = {
    new: jest.fn().mockResolvedValue(mockBadge),
    constructor: jest.fn().mockResolvedValue(mockBadge),
    find: jest.fn(),
    findOne: jest.fn(),
    findOneAndUpdate: jest.fn(),
    deleteOne: jest.fn(),
    create: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BadgeService,
        {
          provide: getModelToken(Badge.name),
          useValue: mockBadgeModel,
        },
      ],
    }).compile();

    service = module.get<BadgeService>(BadgeService);
    model = module.get<Model<BadgeDocument>>(getModelToken(Badge.name));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a badge', async () => {
      const createDto: CreateBadgeDto = {
        id: 'badge123',
        name: 'Test Badge',
        description: 'Test Description',
        icon: '🏆',
        type: BadgeType.streak,
        requiredValue: 7,
        pointsReward: 100,
      };

      mockBadgeModel.create.mockResolvedValue(mockBadge);

      const result = await service.create(createDto);

      expect(result).toEqual(mockBadge);
      expect(mockBadgeModel.create).toHaveBeenCalledWith(createDto);
    });
  });

  describe('findOne', () => {
    it('should return a badge', async () => {
      mockBadgeModel.findOne.mockResolvedValue(mockBadge);

      const result = await service.findOne('badge123');

      expect(result).toEqual(mockBadge);
      expect(mockBadgeModel.findOne).toHaveBeenCalledWith({ id: 'badge123' });
    });

    it('should throw NotFoundException if badge not found', async () => {
      mockBadgeModel.findOne.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
