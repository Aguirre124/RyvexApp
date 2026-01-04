import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SportsService } from './sports.service';
import { CreateSportDto, UpdateSportDto } from './dto/sport.dto';
import { Roles, Public } from '../common/decorators/auth.decorators';

@ApiTags('sports')
@ApiBearerAuth()
@Controller('sports')
export class SportsController {
  constructor(private readonly sportsService: SportsService) {}

  @Post()
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Create a new sport (Admin only)' })
  create(@Body() createSportDto: CreateSportDto) {
    return this.sportsService.create(createSportDto);
  }

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get all sports' })
  findAll() {
    return this.sportsService.findAll();
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get sport by ID' })
  findOne(@Param('id') id: string) {
    return this.sportsService.findOne(id);
  }

  @Patch(':id')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Update sport (Admin only)' })
  update(@Param('id') id: string, @Body() updateSportDto: UpdateSportDto) {
    return this.sportsService.update(id, updateSportDto);
  }

  @Delete(':id')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Deactivate sport (Admin only)' })
  remove(@Param('id') id: string) {
    return this.sportsService.remove(id);
  }
}
