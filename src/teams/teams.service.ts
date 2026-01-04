import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTeamDto, UpdateTeamDto } from './dto/team.dto';

@Injectable()
export class TeamsService {
  constructor(private prisma: PrismaService) {}

  async create(createTeamDto: CreateTeamDto, userId: string) {
    return this.prisma.team.create({
      data: {
        ...createTeamDto,
        players: {
          create: {
            playerId: createTeamDto.captainId,
          },
        },
      },
      include: {
        captain: {
          select: { id: true, name: true, email: true },
        },
        sport: true,
        _count: {
          select: { players: true },
        },
      },
    });
  }

  async findAll(sportId?: string) {
    return this.prisma.team.findMany({
      where: {
        isActive: true,
        ...(sportId && { sportId }),
      },
      include: {
        captain: {
          select: { id: true, name: true, email: true },
        },
        sport: true,
        _count: {
          select: { players: true, homeMatches: true, awayMatches: true },
        },
      },
    });
  }

  async findOne(id: string) {
    const team = await this.prisma.team.findUnique({
      where: { id },
      include: {
        captain: {
          select: { id: true, name: true, email: true },
        },
        sport: true,
        players: {
          where: { isActive: true },
          include: {
            player: {
              select: {
                id: true,
                name: true,
                email: true,
                avatar: true,
              },
            },
          },
        },
        _count: {
          select: { homeMatches: true, awayMatches: true },
        },
      },
    });

    if (!team) {
      throw new NotFoundException('Team not found');
    }

    return team;
  }

  async update(id: string, updateTeamDto: UpdateTeamDto, userId: string) {
    const team = await this.findOne(id);

    if (team.captainId !== userId) {
      throw new ForbiddenException('Only team captain can update team');
    }

    return this.prisma.team.update({
      where: { id },
      data: updateTeamDto,
      include: {
        captain: {
          select: { id: true, name: true, email: true },
        },
        sport: true,
      },
    });
  }

  async addPlayer(teamId: string, playerId: string, userId: string) {
    const team = await this.findOne(teamId);

    if (team.captainId !== userId) {
      throw new ForbiddenException('Only team captain can add players');
    }

    const existing = await this.prisma.teamPlayer.findUnique({
      where: {
        teamId_playerId: { teamId, playerId },
      },
    });

    if (existing) {
      if (existing.isActive) {
        throw new ConflictException('Player already in team');
      }
      // Reactivate player
      return this.prisma.teamPlayer.update({
        where: { id: existing.id },
        data: { isActive: true },
      });
    }

    return this.prisma.teamPlayer.create({
      data: {
        teamId,
        playerId,
      },
      include: {
        player: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  async removePlayer(teamId: string, playerId: string, userId: string) {
    const team = await this.findOne(teamId);

    if (team.captainId !== userId) {
      throw new ForbiddenException('Only team captain can remove players');
    }

    if (playerId === team.captainId) {
      throw new ForbiddenException('Cannot remove team captain');
    }

    const teamPlayer = await this.prisma.teamPlayer.findUnique({
      where: {
        teamId_playerId: { teamId, playerId },
      },
    });

    if (!teamPlayer) {
      throw new NotFoundException('Player not in team');
    }

    return this.prisma.teamPlayer.update({
      where: { id: teamPlayer.id },
      data: { isActive: false },
    });
  }

  async remove(id: string, userId: string) {
    const team = await this.findOne(id);

    if (team.captainId !== userId) {
      throw new ForbiddenException('Only team captain can deactivate team');
    }

    return this.prisma.team.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
