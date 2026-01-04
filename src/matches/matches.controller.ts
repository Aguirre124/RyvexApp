import { Controller, Get, Post, Body, Patch, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { MatchesService } from './matches.service';
import { CreateMatchDto, UpdateMatchDto, StartMatchDto } from './dto/match.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/auth.decorators';

@ApiTags('matches')
@ApiBearerAuth()
@Controller('matches')
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new match' })
  create(@Body() createMatchDto: CreateMatchDto, @CurrentUser('id') userId: string) {
    return this.matchesService.create(createMatchDto, userId);
  }

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get all matches' })
  findAll(
    @Query('sportId') sportId?: string,
    @Query('tournamentId') tournamentId?: string,
    @Query('status') status?: string,
  ) {
    return this.matchesService.findAll(sportId, tournamentId, status);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get match by ID with full details' })
  findOne(@Param('id') id: string) {
    return this.matchesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update match (Creator only)' })
  update(
    @Param('id') id: string,
    @Body() updateMatchDto: UpdateMatchDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.matchesService.update(id, updateMatchDto, userId);
  }

  @Post(':id/start')
  @ApiOperation({ summary: 'Start match (Captain or Creator)' })
  start(
    @Param('id') id: string,
    @Body() startMatchDto: StartMatchDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.matchesService.startMatch(id, userId, startMatchDto.duration);
  }

  @Post(':id/pause')
  @ApiOperation({ summary: 'Pause match' })
  pause(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.matchesService.pauseMatch(id, userId);
  }

  @Post(':id/resume')
  @ApiOperation({ summary: 'Resume match' })
  resume(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.matchesService.resumeMatch(id, userId);
  }

  @Post(':id/end')
  @ApiOperation({ summary: 'End match' })
  end(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.matchesService.endMatch(id, userId);
  }

  @Post(':id/validate')
  @ApiOperation({ summary: 'Validate match results (Captain only)' })
  validate(
    @Param('id') id: string,
    @Body() body: { status: string; notes?: string },
    @CurrentUser('id') userId: string,
  ) {
    return this.matchesService.validateMatch(id, userId, body.status, body.notes);
  }
}
