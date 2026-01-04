import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMatchEventDto } from './dto/match-event.dto';

@Injectable()
export class MatchEventsService {
  constructor(private prisma: PrismaService) {}

  async create(createMatchEventDto: CreateMatchEventDto, userId: string) {
    const match = await this.prisma.match.findUnique({
      where: { id: createMatchEventDto.matchId },
      include: {
        homeTeam: { include: { captain: true } },
        awayTeam: { include: { captain: true } },
      },
    });

    if (!match) {
      throw new NotFoundException('Match not found');
    }

    if (match.status !== 'LIVE') {
      throw new BadRequestException('Match is not live');
    }

    // Verify user is captain or match creator
    const isAuthorized =
      match.homeTeam.captainId === userId ||
      match.awayTeam.captainId === userId ||
      match.creatorId === userId;

    if (!isAuthorized) {
      throw new ForbiddenException('Only captains or match creator can create events');
    }

    const event = await this.prisma.matchEvent.create({
      data: {
        matchId: createMatchEventDto.matchId,
        type: createMatchEventDto.type as any,
        playerId: createMatchEventDto.playerId,
        teamId: createMatchEventDto.teamId,
        minute: createMatchEventDto.minute,
        details: createMatchEventDto.details,
        timestamp: new Date(),
        createdById: userId,
      },
      include: {
        player: {
          select: { id: true, name: true, avatar: true },
        },
        team: {
          select: { id: true, name: true },
        },
        createdBy: {
          select: { id: true, name: true },
        },
      },
    });

    // Update scores if goal
    if (event.type === 'GOAL' && event.teamId) {
      if (event.teamId === match.homeTeamId) {
        await this.prisma.match.update({
          where: { id: match.id },
          data: { homeScore: { increment: 1 } },
        });
      } else if (event.teamId === match.awayTeamId) {
        await this.prisma.match.update({
          where: { id: match.id },
          data: { awayScore: { increment: 1 } },
        });
      }
    }

    return event;
  }

  async findByMatch(matchId: string, includeCancelled: boolean = false) {
    return this.prisma.matchEvent.findMany({
      where: {
        matchId,
        ...(includeCancelled ? {} : { isCancelled: false }),
      },
      include: {
        player: {
          select: { id: true, name: true, avatar: true },
        },
        team: {
          select: { id: true, name: true },
        },
        createdBy: {
          select: { id: true, name: true },
        },
      },
      orderBy: { timestamp: 'asc' },
    });
  }

  async findOne(id: string) {
    const event = await this.prisma.matchEvent.findUnique({
      where: { id },
      include: {
        match: {
          include: {
            homeTeam: true,
            awayTeam: true,
          },
        },
        player: {
          select: { id: true, name: true },
        },
        team: {
          select: { id: true, name: true },
        },
      },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return event;
  }

  async cancelEvent(id: string, userId: string, cancelReason: string) {
    const event = await this.findOne(id);

    if (event.match.status === 'FINISHED') {
      throw new BadRequestException('Cannot cancel events from finished matches');
    }

    if (event.createdById !== userId) {
      throw new ForbiddenException('Only event creator can cancel event');
    }

    if (event.isCancelled) {
      throw new BadRequestException('Event already cancelled');
    }

    const cancelled = await this.prisma.matchEvent.update({
      where: { id },
      data: {
        isCancelled: true,
        cancelReason,
      },
    });

    // Adjust scores if cancelled goal
    if (event.type === 'GOAL' && event.teamId) {
      if (event.teamId === event.match.homeTeamId) {
        await this.prisma.match.update({
          where: { id: event.matchId },
          data: { homeScore: { decrement: 1 } },
        });
      } else if (event.teamId === event.match.awayTeamId) {
        await this.prisma.match.update({
          where: { id: event.matchId },
          data: { awayScore: { decrement: 1 } },
        });
      }
    }

    return cancelled;
  }
}
