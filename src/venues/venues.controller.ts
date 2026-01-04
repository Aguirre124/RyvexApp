import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { VenuesService } from './venues.service';
import { CreateVenueDto, UpdateVenueDto } from './dto/venue.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/auth.decorators';

@ApiTags('venues')
@ApiBearerAuth()
@Controller('venues')
export class VenuesController {
  constructor(private readonly venuesService: VenuesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new venue' })
  create(
    @Body() createVenueDto: CreateVenueDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.venuesService.create(createVenueDto, userId);
  }

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get all venues' })
  findAll(@Query('city') city?: string) {
    return this.venuesService.findAll(city);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get venue by ID' })
  findOne(@Param('id') id: string) {
    return this.venuesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update venue' })
  update(@Param('id') id: string, @Body() updateVenueDto: UpdateVenueDto) {
    return this.venuesService.update(id, updateVenueDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Deactivate venue' })
  remove(@Param('id') id: string) {
    return this.venuesService.remove(id);
  }
}
