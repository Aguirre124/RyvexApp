import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVenueDto, UpdateVenueDto } from './dto/venue.dto';

@Injectable()
export class VenuesService {
  constructor(private prisma: PrismaService) {}

  async create(createVenueDto: CreateVenueDto, managerId?: string) {
    return this.prisma.venue.create({
      data: {
        ...createVenueDto,
        managerId,
      },
    });
  }

  async findAll(city?: string) {
    return this.prisma.venue.findMany({
      where: {
        isActive: true,
        ...(city && { city }),
      },
      include: {
        manager: {
          select: { id: true, name: true, email: true },
        },
        _count: {
          select: { matches: true },
        },
      },
    });
  }

  async findOne(id: string) {
    const venue = await this.prisma.venue.findUnique({
      where: { id },
      include: {
        manager: {
          select: { id: true, name: true, email: true, phoneNumber: true },
        },
        matches: {
          take: 10,
          orderBy: { scheduledAt: 'desc' },
          include: {
            homeTeam: { select: { name: true } },
            awayTeam: { select: { name: true } },
          },
        },
      },
    });

    if (!venue) {
      throw new NotFoundException('Venue not found');
    }

    return venue;
  }

  async update(id: string, updateVenueDto: UpdateVenueDto) {
    await this.findOne(id);

    return this.prisma.venue.update({
      where: { id },
      data: updateVenueDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.venue.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
