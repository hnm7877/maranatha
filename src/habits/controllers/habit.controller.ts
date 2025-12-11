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
import { HabitService } from '../services/habit.service';
import { CreateHabitDto } from '../dto/create-habit.dto';
import { UpdateHabitDto } from '../dto/update-habit.dto';
import { CompleteHabitDto } from '../dto/complete-habit.dto';
import { PaginationDto } from '../dto/pagination.dto';

@ApiTags('habits')
@Controller('habits')
export class HabitController {
  constructor(private readonly habitService: HabitService) {}

  @Post()
  @ApiOperation({ summary: 'Créer une nouvelle habitude' })
  async create(@Body() createHabitDto: CreateHabitDto) {
    return this.habitService.create(createHabitDto);
  }

  @Get()
  @ApiOperation({ summary: 'Récupérer toutes les habitudes' })
  @ApiQuery({
    name: 'userId',
    required: false,
    description: "Filtrer par ID d'utilisateur",
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(
    @Query('userId') userId?: string,
    @Query() paginationDto?: PaginationDto,
  ) {
    return this.habitService.findAll(
      userId,
      paginationDto?.page,
      paginationDto?.limit,
    );
  }

  @Get('user/:userId')
  @ApiOperation({ summary: "Récupérer les habitudes d'un utilisateur" })
  @ApiParam({ name: 'userId', description: "L'ID de l'utilisateur" })
  @ApiQuery({
    name: 'isActive',
    required: false,
    description: 'Filtrer par statut actif/inactif',
    type: Boolean,
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findByUserId(
    @Param('userId') userId: string,
    @Query('isActive') isActive?: boolean,
    @Query() paginationDto?: PaginationDto,
  ) {
    return this.habitService.findByUserId(
      userId,
      isActive,
      paginationDto?.page,
      paginationDto?.limit,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Récupérer une habitude par ID' })
  @ApiParam({ name: 'id', description: "L'ID de l'habitude" })
  async findOne(@Param('id') id: string) {
    return this.habitService.findOne(id);
  }

  @Get(':id/completion-rate')
  @ApiOperation({ summary: "Récupérer le taux de complétion d'une habitude" })
  @ApiParam({ name: 'id', description: "L'ID de l'habitude" })
  async getCompletionRate(@Param('id') id: string) {
    const rate = await this.habitService.getCompletionRate(id);
    return { completionRate: rate };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Mettre à jour une habitude' })
  @ApiParam({ name: 'id', description: "L'ID de l'habitude" })
  async update(
    @Param('id') id: string,
    @Body() updateHabitDto: UpdateHabitDto,
  ) {
    return this.habitService.update(id, updateHabitDto);
  }

  @Post(':id/complete')
  @ApiOperation({
    summary: 'Marquer une habitude comme complétée pour une date',
  })
  @ApiParam({ name: 'id', description: "L'ID de l'habitude" })
  async complete(
    @Param('id') id: string,
    @Body() completeHabitDto: CompleteHabitDto,
  ) {
    return this.habitService.completeHabit(id, completeHabitDto);
  }

  @Post(':id/uncomplete')
  @ApiOperation({
    summary: "Annuler la complétion d'une habitude pour une date",
  })
  @ApiParam({ name: 'id', description: "L'ID de l'habitude" })
  @ApiQuery({
    name: 'date',
    description: 'Date au format YYYY-MM-DD',
    type: String,
  })
  async uncomplete(@Param('id') id: string, @Query('date') date: string) {
    return this.habitService.uncompleteHabit(id, date);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Supprimer une habitude' })
  @ApiParam({ name: 'id', description: "L'ID de l'habitude" })
  async remove(@Param('id') id: string) {
    await this.habitService.remove(id);
    return { message: 'Habitude supprimée avec succès' };
  }
}
