import { Controller, Get, Post, Body, Param, Patch, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { MatchEventsService } from './match-events.service';
import { CreateMatchEventDto, CancelEventDto } from './dto/match-event.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/auth.decorators';

@ApiTags('match-events')
@ApiBearerAuth()
@Controller('match-events')
export class MatchEventsController {
  constructor(private readonly matchEventsService: MatchEventsService) {}

  @Post()
  @ApiOperation({ summary: 'Create match event (Captain or Creator)' })
  create(
    @Body() createMatchEventDto: CreateMatchEventDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.matchEventsService.create(createMatchEventDto, userId);
  }

  @Public()
  @Get('match/:matchId')
  @ApiOperation({ summary: 'Get all events for a match' })
  findByMatch(
    @Param('matchId') matchId: string,
    @Query('includeCancelled') includeCancelled?: boolean,
  ) {
    return this.matchEventsService.findByMatch(matchId, includeCancelled);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get event by ID' })
  findOne(@Param('id') id: string) {
    return this.matchEventsService.findOne(id);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel event (Creator only)' })
  cancel(
    @Param('id') id: string,
    @Body() cancelEventDto: CancelEventDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.matchEventsService.cancelEvent(id, userId, cancelEventDto.cancelReason);
  }
}
