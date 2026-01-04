import { Module } from '@nestjs/common';
import { MatchEventsService } from './match-events.service';
import { MatchEventsController } from './match-events.controller';
import { MatchEventsGateway } from './match-events.gateway';

@Module({
  controllers: [MatchEventsController],
  providers: [MatchEventsService, MatchEventsGateway],
  exports: [MatchEventsService],
})
export class MatchEventsModule {}
