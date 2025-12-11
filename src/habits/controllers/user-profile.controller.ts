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
import { UserProfileService } from '../services/user-profile.service';
import { CreateUserProfileDto } from '../dto/create-user-profile.dto';
import { UpdateUserProfileDto } from '../dto/update-user-profile.dto';
import { PaginationDto } from '../dto/pagination.dto';

@ApiTags('user-profiles')
@Controller('user-profiles')
export class UserProfileController {
  constructor(private readonly userProfileService: UserProfileService) {}

  @Post()
  @ApiOperation({ summary: 'Créer un nouveau profil utilisateur' })
  async create(@Body() createUserProfileDto: CreateUserProfileDto) {
    return this.userProfileService.create(createUserProfileDto);
  }

  @Get()
  @ApiOperation({ summary: 'Récupérer tous les profils utilisateurs' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(@Query() paginationDto: PaginationDto) {
    return this.userProfileService.findAll(
      paginationDto.page,
      paginationDto.limit,
    );
  }

  @Get('email/:email')
  @ApiOperation({ summary: 'Récupérer un profil utilisateur par email' })
  @ApiParam({ name: 'email', description: "L'email de l'utilisateur" })
  async findByEmail(@Param('email') email: string) {
    return this.userProfileService.findByEmail(email);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Récupérer un profil utilisateur par ID' })
  @ApiParam({ name: 'id', description: "L'ID du profil utilisateur" })
  async findOne(@Param('id') id: string) {
    return this.userProfileService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Mettre à jour un profil utilisateur' })
  @ApiParam({ name: 'id', description: "L'ID du profil utilisateur" })
  async update(
    @Param('id') id: string,
    @Body() updateUserProfileDto: UpdateUserProfileDto,
  ) {
    return this.userProfileService.update(id, updateUserProfileDto);
  }

  @Post(':id/experience')
  @ApiOperation({ summary: "Ajouter des points d'expérience à un utilisateur" })
  @ApiParam({ name: 'id', description: "L'ID du profil utilisateur" })
  @ApiQuery({
    name: 'points',
    description: 'Nombre de points à ajouter',
    type: Number,
  })
  async addExperiencePoints(
    @Param('id') id: string,
    @Query('points') points: number,
  ) {
    return this.userProfileService.addExperiencePoints(id, points);
  }

  @Post(':id/badges/:badgeId')
  @ApiOperation({ summary: 'Débloquer un badge pour un utilisateur' })
  @ApiParam({ name: 'id', description: "L'ID du profil utilisateur" })
  @ApiParam({ name: 'badgeId', description: "L'ID du badge à débloquer" })
  async unlockBadge(
    @Param('id') id: string,
    @Param('badgeId') badgeId: string,
  ) {
    return this.userProfileService.unlockBadge(id, badgeId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Supprimer un profil utilisateur' })
  @ApiParam({ name: 'id', description: "L'ID du profil utilisateur" })
  async remove(@Param('id') id: string) {
    await this.userProfileService.remove(id);
    return { message: 'Profil utilisateur supprimé avec succès' };
  }
}
