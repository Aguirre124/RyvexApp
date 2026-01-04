import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTournamentDto } from './dto/tournament.dto';

@Injectable()
export class TournamentsService {
  constructor(private prisma: PrismaService) {}

  async create(createTournamentDto: CreateTournamentDto, creatorId: string) {
    return this.prisma.tournament.create({
      data: {
        ...createTournamentDto,
        creatorId,
      },
      include: {
        sport: true,
        creator: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  async findAll(sportId?: string, status?: string) {
    return this.prisma.tournament.findMany({
      where: {
        ...(sportId && { sportId }),
        ...(status && { status: status as any }),
      },
      include: {
        sport: true,
        creator: {
          select: { id: true, name: true },
        },
        _count: {
          select: { teams: true, matches: true },
        },
      },
      orderBy: { startDate: 'desc' },
    });
  }

  async findOne(id: string) {
    const tournament = await this.prisma.tournament.findUnique({
      where: { id },
      include: {
        sport: true,
        creator: {
          select: { id: true, name: true, email: true },
        },
        teams: {
          include: {
            team: {
              include: {
                captain: {
                  select: { id: true, name: true },
                },
              },
            },
          },
        },
        matches: {
          include: {
            homeTeam: true,
            awayTeam: true,
          },
          orderBy: { scheduledAt: 'asc' },
        },
      },
    });

    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }

    return tournament;
  }

  async registerTeam(tournamentId: string, teamId: string) {
    const tournament = await this.findOne(tournamentId);

    if (tournament.status !== 'DRAFT') {
      throw new BadRequestException('Cannot register teams after tournament has started');
    }

    return this.prisma.tournamentTeam.create({
      data: {
        tournamentId,
        teamId,
      },
      include: {
        team: {
          include: {
            captain: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });
  }

  async generateRoundRobinMatches(tournamentId: string, userId: string) {
    const tournament = await this.findOne(tournamentId);

    if (tournament.creatorId !== userId) {
      throw new ForbiddenException('Only tournament creator can generate matches');
    }

    if (tournament.status !== 'DRAFT') {
      throw new BadRequestException('Matches already generated');
    }

    const teams = tournament.teams.map(tt => tt.team);
    
    if (teams.length < 2) {
      throw new BadRequestException('Need at least 2 teams to generate matches');
    }

    const matches: any[] = [];
    for (let i = 0; i < teams.length; i++) {
      for (let j = i + 1; j < teams.length; j++) {
        matches.push({
          sportId: tournament.sportId,
          tournamentId: tournament.id,
          homeTeamId: teams[i].id,
          awayTeamId: teams[j].id,
          creatorId: userId,
          scheduledAt: new Date(tournament.startDate),
        });
      }
    }

    await this.prisma.match.createMany({
      data: matches,
    });

    await this.prisma.tournament.update({
      where: { id: tournamentId },
      data: { status: 'ACTIVE' },
    });

    return { message: `${matches.length} matches generated successfully` };
  }

  async startTournament(id: string, userId: string) {
    const tournament = await this.findOne(id);

    if (tournament.creatorId !== userId) {
      throw new ForbiddenException('Only tournament creator can start tournament');
    }

    return this.prisma.tournament.update({
      where: { id },
      data: { status: 'ACTIVE' },
    });
  }

  async completeTournament(id: string, userId: string) {
    const tournament = await this.findOne(id);

    if (tournament.creatorId !== userId) {
      throw new ForbiddenException('Only tournament creator can complete tournament');
    }

    return this.prisma.tournament.update({
      where: { id },
      data: { 
        status: 'COMPLETED',
        endDate: new Date(),
      },
    });
  }
}
