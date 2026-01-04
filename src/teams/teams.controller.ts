import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TeamsService } from './teams.service';
import { CreateTeamDto, UpdateTeamDto, AddPlayerDto, RemovePlayerDto } from './dto/team.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/auth.decorators';

@ApiTags('teams')
@ApiBearerAuth()
@Controller('teams')
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new team' })
  create(@Body() createTeamDto: CreateTeamDto, @CurrentUser('id') userId: string) {
    return this.teamsService.create(createTeamDto, userId);
  }

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get all teams' })
  findAll(@Query('sportId') sportId?: string) {
    return this.teamsService.findAll(sportId);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get team by ID' })
  findOne(@Param('id') id: string) {
    return this.teamsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update team (Captain only)' })
  update(
    @Param('id') id: string,
    @Body() updateTeamDto: UpdateTeamDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.teamsService.update(id, updateTeamDto, userId);
  }

  @Post(':id/players')
  @ApiOperation({ summary: 'Add player to team (Captain only)' })
  addPlayer(
    @Param('id') id: string,
    @Body() addPlayerDto: AddPlayerDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.teamsService.addPlayer(id, addPlayerDto.playerId, userId);
  }

  @Delete(':id/players')
  @ApiOperation({ summary: 'Remove player from team (Captain only)' })
  removePlayer(
    @Param('id') id: string,
    @Body() removePlayerDto: RemovePlayerDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.teamsService.removePlayer(id, removePlayerDto.playerId, userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Deactivate team (Captain only)' })
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.teamsService.remove(id, userId);
  }
}
