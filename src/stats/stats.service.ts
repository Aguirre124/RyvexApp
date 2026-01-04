import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StatsService {
  constructor(private prisma: PrismaService) {}

  async getPlayerStats(playerId: string, tournamentId?: string) {
    const eventsQuery: any = {
      playerId,
      isCancelled: false,
      match: {
        status: 'FINISHED',
        ...(tournamentId && { tournamentId }),
      },
    };

    const [goals, yellowCards, redCards, matches] = await Promise.all([
      this.prisma.matchEvent.count({
        where: { ...eventsQuery, type: 'GOAL' },
      }),
      this.prisma.matchEvent.count({
        where: { ...eventsQuery, type: 'YELLOW_CARD' },
      }),
      this.prisma.matchEvent.count({
        where: { ...eventsQuery, type: 'RED_CARD' },
      }),
      this.prisma.match.count({
        where: {
          status: 'FINISHED',
          ...(tournamentId && { tournamentId }),
          OR: [
            { homeTeam: { players: { some: { playerId } } } },
            { awayTeam: { players: { some: { playerId } } } },
          ],
        },
      }),
    ]);

    return {
      playerId,
      goals,
      yellowCards,
      redCards,
      matchesPlayed: matches,
    };
  }

  async getTeamStats(teamId: string, tournamentId?: string) {
    const matchQuery: any = {
      status: 'FINISHED',
      ...(tournamentId && { tournamentId }),
      OR: [{ homeTeamId: teamId }, { awayTeamId: teamId }],
    };

    const matches = await this.prisma.match.findMany({
      where: matchQuery,
      select: {
        id: true,
        homeTeamId: true,
        awayTeamId: true,
        homeScore: true,
        awayScore: true,
      },
    });

    let wins = 0;
    let draws = 0;
    let losses = 0;
    let goalsFor = 0;
    let goalsAgainst = 0;

    matches.forEach((match) => {
      const isHome = match.homeTeamId === teamId;
      const teamScore = isHome ? match.homeScore : match.awayScore;
      const opponentScore = isHome ? match.awayScore : match.homeScore;

      goalsFor += teamScore;
      goalsAgainst += opponentScore;

      if (teamScore > opponentScore) wins++;
      else if (teamScore === opponentScore) draws++;
      else losses++;
    });

    return {
      teamId,
      matchesPlayed: matches.length,
      wins,
      draws,
      losses,
      goalsFor,
      goalsAgainst,
      goalDifference: goalsFor - goalsAgainst,
      points: wins * 3 + draws,
    };
  }

  async getTournamentStandings(tournamentId: string) {
    const tournament = await this.prisma.tournament.findUnique({
      where: { id: tournamentId },
      include: {
        teams: {
          include: {
            team: {
              select: { id: true, name: true, logoUrl: true },
            },
          },
        },
      },
    });

    if (!tournament) {
      throw new Error('Tournament not found');
    }

    const standings = await Promise.all(
      tournament.teams.map(async (tt) => {
        const stats = await this.getTeamStats(tt.teamId, tournamentId);
        return {
          ...tt.team,
          ...stats,
        };
      }),
    );

    // Sort by points, then goal difference, then goals for
    standings.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.goalDifference !== a.goalDifference)
        return b.goalDifference - a.goalDifference;
      return b.goalsFor - a.goalsFor;
    });

    return standings;
  }

  async getTopScorers(tournamentId?: string, sportId?: string, limit: number = 10) {
    const eventsQuery: any = {
      type: 'GOAL',
      isCancelled: false,
      match: {
        status: 'FINISHED',
        ...(tournamentId && { tournamentId }),
        ...(sportId && { sportId }),
      },
    };

    const goalsByPlayer = await this.prisma.matchEvent.groupBy({
      by: ['playerId'],
      where: eventsQuery,
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: limit,
    });

    const topScorers = await Promise.all(
      goalsByPlayer.map(async (item) => {
        if (!item.playerId) return null;
        const player = await this.prisma.user.findUnique({
          where: { id: item.playerId },
          select: { id: true, name: true, avatar: true },
        });

        return {
          ...player,
          goals: item._count.id,
        };
      }),
    );

    return topScorers.filter(scorer => scorer !== null);
  }

  async getMatchSummary(matchId: string) {
    const match = await this.prisma.match.findUnique({
      where: { id: matchId },
      include: {
        homeTeam: { select: { id: true, name: true, logoUrl: true } },
        awayTeam: { select: { id: true, name: true, logoUrl: true } },
        events: {
          where: { isCancelled: false },
          orderBy: { timestamp: 'asc' },
          include: {
            player: { select: { id: true, name: true, avatar: true } },
            team: { select: { id: true, name: true } },
          },
        },
      },
    });
if (!match) {
      throw new Error('Match not found');
    }

    
    const goalsByTeam = {
      [match.homeTeamId]: match.events.filter((e) => e.type === 'GOAL' && e.teamId === match.homeTeamId),
      [match.awayTeamId]: match.events.filter((e) => e.type === 'GOAL' && e.teamId === match.awayTeamId),
    };

    const cardsByTeam = {
      [match.homeTeamId]: {
        yellow: match.events.filter((e) => e.type === 'YELLOW_CARD' && e.teamId === match.homeTeamId).length,
        red: match.events.filter((e) => e.type === 'RED_CARD' && e.teamId === match.homeTeamId).length,
      },
      [match.awayTeamId]: {
        yellow: match.events.filter((e) => e.type === 'YELLOW_CARD' && e.teamId === match.awayTeamId).length,
        red: match.events.filter((e) => e.type === 'RED_CARD' && e.teamId === match.awayTeamId).length,
      },
    };

    return {
      match: {
        id: match.id,
        status: match.status,
        homeTeam: match.homeTeam,
        awayTeam: match.awayTeam,
        homeScore: match.homeScore,
        awayScore: match.awayScore,
        startedAt: match.startedAt,
        endedAt: match.endedAt,
      },
      goals: goalsByTeam,
      cards: cardsByTeam,
      events: match.events,
    };
  }
}
