import { Controller, Get, Post, Body, Patch, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TournamentsService } from './tournaments.service';
import { CreateTournamentDto, RegisterTeamDto, GenerateMatchesDto } from './dto/tournament.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/auth.decorators';

@ApiTags('tournaments')
@ApiBearerAuth()
@Controller('tournaments')
export class TournamentsController {
  constructor(private readonly tournamentsService: TournamentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new tournament' })
  create(
    @Body() createTournamentDto: CreateTournamentDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.tournamentsService.create(createTournamentDto, userId);
  }

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get all tournaments' })
  findAll(@Query('sportId') sportId?: string, @Query('status') status?: string) {
    return this.tournamentsService.findAll(sportId, status);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get tournament by ID' })
  findOne(@Param('id') id: string) {
    return this.tournamentsService.findOne(id);
  }

  @Post(':id/teams')
  @ApiOperation({ summary: 'Register team in tournament' })
  registerTeam(@Param('id') id: string, @Body() registerTeamDto: RegisterTeamDto) {
    return this.tournamentsService.registerTeam(id, registerTeamDto.teamId);
  }

  @Post(':id/generate-matches')
  @ApiOperation({ summary: 'Generate round-robin matches (Creator only)' })
  generateMatches(
    @Param('id') id: string,
    @Body() generateMatchesDto: GenerateMatchesDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.tournamentsService.generateRoundRobinMatches(id, userId);
  }

  @Patch(':id/start')
  @ApiOperation({ summary: 'Start tournament (Creator only)' })
  start(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.tournamentsService.startTournament(id, userId);
  }

  @Patch(':id/complete')
  @ApiOperation({ summary: 'Complete tournament (Creator only)' })
  complete(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.tournamentsService.completeTournament(id, userId);
  }
}
