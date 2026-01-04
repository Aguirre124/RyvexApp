import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSportDto, UpdateSportDto } from './dto/sport.dto';

@Injectable()
export class SportsService {
  constructor(private prisma: PrismaService) {}

  async create(createSportDto: CreateSportDto) {
    const existing = await this.prisma.sport.findUnique({
      where: { code: createSportDto.code },
    });

    if (existing) {
      throw new ConflictException('Sport with this code already exists');
    }

    return this.prisma.sport.create({
      data: createSportDto,
    });
  }

  async findAll() {
    return this.prisma.sport.findMany({
      where: { isActive: true },
    });
  }

  async findOne(id: string) {
    const sport = await this.prisma.sport.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            tournaments: true,
            matches: true,
            teams: true,
          },
        },
      },
    });

    if (!sport) {
      throw new NotFoundException('Sport not found');
    }

    return sport;
  }

  async update(id: string, updateSportDto: UpdateSportDto) {
    await this.findOne(id);

    return this.prisma.sport.update({
      where: { id },
      data: updateSportDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.sport.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
