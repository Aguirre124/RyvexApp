import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { StatsService } from './stats.service';
import { Public } from '../common/decorators/auth.decorators';

@ApiTags('stats')
@Public()
@Controller('stats')
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get('player/:playerId')
  @ApiOperation({ summary: 'Get player statistics' })
  getPlayerStats(
    @Param('playerId') playerId: string,
    @Query('tournamentId') tournamentId?: string,
  ) {
    return this.statsService.getPlayerStats(playerId, tournamentId);
  }

  @Get('team/:teamId')
  @ApiOperation({ summary: 'Get team statistics' })
  getTeamStats(
    @Param('teamId') teamId: string,
    @Query('tournamentId') tournamentId?: string,
  ) {
    return this.statsService.getTeamStats(teamId, tournamentId);
  }

  @Get('tournament/:tournamentId/standings')
  @ApiOperation({ summary: 'Get tournament standings' })
  getTournamentStandings(@Param('tournamentId') tournamentId: string) {
    return this.statsService.getTournamentStandings(tournamentId);
  }

  @Get('top-scorers')
  @ApiOperation({ summary: 'Get top scorers' })
  getTopScorers(
    @Query('tournamentId') tournamentId?: string,
    @Query('sportId') sportId?: string,
    @Query('limit') limit?: number,
  ) {
    return this.statsService.getTopScorers(tournamentId, sportId, limit);
  }

  @Get('match/:matchId/summary')
  @ApiOperation({ summary: 'Get match summary with detailed statistics' })
  getMatchSummary(@Param('matchId') matchId: string) {
    return this.statsService.getMatchSummary(matchId);
  }
}
