import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiQuery } from '@nestjs/swagger';
import { BadgeService } from '../services/badge.service';
import { CreateBadgeDto } from '../dto/create-badge.dto';
import { UpdateBadgeDto } from '../dto/update-badge.dto';
import { PaginationDto } from '../dto/pagination.dto';

@ApiTags('badges')
@Controller('badges')
export class BadgeController {
  constructor(private readonly badgeService: BadgeService) {}

  @Post()
  @ApiOperation({ summary: 'Créer un nouveau badge' })
  async create(@Body() createBadgeDto: CreateBadgeDto) {
    return this.badgeService.create(createBadgeDto);
  }

  @Post('initialize')
  @ApiOperation({ summary: 'Initialiser les badges par défaut' })
  async initializeDefaultBadges() {
    await this.badgeService.initializeDefaultBadges();
    return { message: 'Badges par défaut initialisés avec succès' };
  }

  @Get()
  @ApiOperation({ summary: 'Récupérer tous les badges' })
  @ApiQuery({
    name: 'type',
    required: false,
    description: 'Filtrer par type de badge',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(
    @Query('type') type?: string,
    @Query() paginationDto?: PaginationDto,
  ) {
    if (type) {
      return this.badgeService.findByType(
        type,
        paginationDto?.page,
        paginationDto?.limit,
      );
    }
    return this.badgeService.findAll(paginationDto?.page, paginationDto?.limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Récupérer un badge par ID' })
  @ApiParam({ name: 'id', description: "L'ID du badge" })
  async findOne(@Param('id') id: string) {
    return this.badgeService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Mettre à jour un badge' })
  @ApiParam({ name: 'id', description: "L'ID du badge" })
  async update(
    @Param('id') id: string,
    @Body() updateBadgeDto: UpdateBadgeDto,
  ) {
    return this.badgeService.update(id, updateBadgeDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Supprimer un badge' })
  @ApiParam({ name: 'id', description: "L'ID du badge" })
  async remove(@Param('id') id: string) {
    await this.badgeService.remove(id);
    return { message: 'Badge supprimé avec succès' };
  }
}
