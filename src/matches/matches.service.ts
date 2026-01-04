import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMatchDto, UpdateMatchDto } from './dto/match.dto';

@Injectable()
export class MatchesService {
  constructor(private prisma: PrismaService) {}

  async create(createMatchDto: CreateMatchDto, creatorId: string) {
    if (createMatchDto.homeTeamId === createMatchDto.awayTeamId) {
      throw new BadRequestException('Home and away teams must be different');
    }

    return this.prisma.match.create({
      data: {
        ...createMatchDto,
        creatorId,
      },
      include: {
        sport: true,
        tournament: true,
        homeTeam: {
          include: {
            captain: { select: { id: true, name: true } },
          },
        },
        awayTeam: {
          include: {
            captain: { select: { id: true, name: true } },
          },
        },
        venue: true,
      },
    });
  }

  async findAll(sportId?: string, tournamentId?: string, status?: string) {
    return this.prisma.match.findMany({
      where: {
        ...(sportId && { sportId }),
        ...(tournamentId && { tournamentId }),
        ...(status && { status: status as any }),
      },
      include: {
        sport: true,
        tournament: { select: { id: true, name: true } },
        homeTeam: {
          select: { id: true, name: true, logoUrl: true },
        },
        awayTeam: {
          select: { id: true, name: true, logoUrl: true },
        },
        venue: { select: { id: true, name: true, city: true } },
      },
      orderBy: { scheduledAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const match = await this.prisma.match.findUnique({
      where: { id },
      include: {
        sport: true,
        tournament: true,
        homeTeam: {
          include: {
            captain: { select: { id: true, name: true } },
            players: {
              where: { isActive: true },
              include: {
                player: {
                  select: { id: true, name: true, avatar: true },
                },
              },
            },
          },
        },
        awayTeam: {
          include: {
            captain: { select: { id: true, name: true } },
            players: {
              where: { isActive: true },
              include: {
                player: {
                  select: { id: true, name: true, avatar: true },
                },
              },
            },
          },
        },
        venue: true,
        events: {
          where: { isCancelled: false },
          orderBy: { timestamp: 'asc' },
          include: {
            player: {
              select: { id: true, name: true },
            },
            team: {
              select: { id: true, name: true },
            },
          },
        },
        validation: true,
      },
    });

    if (!match) {
      throw new NotFoundException('Match not found');
    }

    return match;
  }

  async update(id: string, updateMatchDto: UpdateMatchDto, userId: string) {
    const match = await this.findOne(id);

    if (match.creatorId !== userId) {
      throw new ForbiddenException('Only match creator can update match');
    }

    if (match.status === 'FINISHED') {
      throw new BadRequestException('Cannot update finished match');
    }

    return this.prisma.match.update({
      where: { id },
      data: {
        scheduledAt: updateMatchDto.scheduledAt ? new Date(updateMatchDto.scheduledAt) : undefined,
        status: updateMatchDto.status as any,
        venueId: updateMatchDto.venueId,
      },
      include: {
        homeTeam: true,
        awayTeam: true,
        venue: true,
      },
    });
  }

  async startMatch(id: string, userId: string, duration: number = 90) {
    const match = await this.findOne(id);

    if (match.status !== 'SCHEDULED') {
      throw new BadRequestException('Match already started or finished');
    }

    const isCaptain =
      match.homeTeam.captainId === userId || match.awayTeam.captainId === userId;

    if (!isCaptain && match.creatorId !== userId) {
      throw new ForbiddenException('Only captains or match creator can start match');
    }

    const updated = await this.prisma.match.update({
      where: { id },
      data: {
        status: 'LIVE',
        startedAt: new Date(),
        duration,
      },
    });

    // Create match start event
    await this.prisma.matchEvent.create({
      data: {
        matchId: id,
        type: 'MATCH_START',
        createdById: userId,
        timestamp: new Date(),
        minute: 0,
      },
    });

    return updated;
  }

  async pauseMatch(id: string, userId: string) {
    const match = await this.findOne(id);

    if (match.status !== 'LIVE') {
      throw new BadRequestException('Match is not live');
    }

    return this.prisma.match.update({
      where: { id },
      data: { status: 'PAUSED' },
    });
  }

  async resumeMatch(id: string, userId: string) {
    const match = await this.findOne(id);

    if (match.status !== 'PAUSED') {
      throw new BadRequestException('Match is not paused');
    }

    return this.prisma.match.update({
      where: { id },
      data: { status: 'LIVE' },
    });
  }

  async endMatch(id: string, userId: string) {
    const match = await this.findOne(id);

    if (match.status !== 'LIVE' && match.status !== 'PAUSED') {
      throw new BadRequestException('Match is not active');
    }

    const updated = await this.prisma.match.update({
      where: { id },
      data: {
        status: 'FINISHED',
        endedAt: new Date(),
      },
    });

    // Create match end event
    await this.prisma.matchEvent.create({
      data: {
        matchId: id,
        type: 'MATCH_END',
        createdById: userId,
        timestamp: new Date(),
      },
    });

    // Create validation record
    await this.prisma.matchValidation.create({
      data: {
        matchId: id,
        homeCaptainId: match.homeTeam.captainId,
        awayCaptainId: match.awayTeam.captainId,
      },
    });

    return updated;
  }

  async validateMatch(id: string, userId: string, status: string, notes?: string) {
    const match = await this.findOne(id);

    if (!match.validation) {
      throw new BadRequestException('Match validation not initialized');
    }

    const isHomeCaptain = match.homeTeam.captainId === userId;
    const isAwayCaptain = match.awayTeam.captainId === userId;

    if (!isHomeCaptain && !isAwayCaptain) {
      throw new ForbiddenException('Only team captains can validate match');
    }

    const updateData: any = {};

    if (isHomeCaptain) {
      updateData.homeCaptainStatus = status;
      updateData.homeCaptainNotes = notes;
    } else {
      updateData.awayCaptainStatus = status;
      updateData.awayCaptainNotes = notes;
    }

    const validation = await this.prisma.matchValidation.update({
      where: { matchId: id },
      data: updateData,
    });

    // Check if both captains have validated
    if (
      validation.homeCaptainStatus !== 'PENDING' &&
      validation.awayCaptainStatus !== 'PENDING'
    ) {
      if (
        validation.homeCaptainStatus === 'CONFIRMED' &&
        validation.awayCaptainStatus === 'CONFIRMED'
      ) {
        await this.prisma.matchValidation.update({
          where: { matchId: id },
          data: {
            finalStatus: 'CONFIRMED',
            validatedAt: new Date(),
          },
        });
      } else {
        await this.prisma.matchValidation.update({
          where: { matchId: id },
          data: { finalStatus: 'DISPUTED' },
        });
      }
    }

    return validation;
  }
}
