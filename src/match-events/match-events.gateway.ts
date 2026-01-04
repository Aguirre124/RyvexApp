import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { MatchEventsService } from './match-events.service';

@WebSocketGateway({
  cors: {
    origin: process.env.WS_CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  },
  namespace: '/matches',
})
export class MatchEventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(MatchEventsGateway.name);
  private matchRooms = new Map<string, Set<string>>();

  constructor(private matchEventsService: MatchEventsService) {}

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    
    // Remove client from all rooms
    this.matchRooms.forEach((clients, matchId) => {
      clients.delete(client.id);
      if (clients.size === 0) {
        this.matchRooms.delete(matchId);
      }
    });
  }

  @SubscribeMessage('joinMatch')
  handleJoinMatch(
    @MessageBody() data: { matchId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { matchId } = data;
    
    client.join(`match:${matchId}`);
    
    if (!this.matchRooms.has(matchId)) {
      this.matchRooms.set(matchId, new Set());
    }
    const room = this.matchRooms.get(matchId);
    if (room) {
      room.add(client.id);
    }
    
    this.logger.log(`Client ${client.id} joined match ${matchId}`);
    
    return { success: true, matchId };
  }

  @SubscribeMessage('leaveMatch')
  handleLeaveMatch(
    @MessageBody() data: { matchId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { matchId } = data;
    
    client.leave(`match:${matchId}`);
    
    const room = this.matchRooms.get(matchId);
    if (room) {
      room.delete(client.id);
      if (room.size === 0) {
        this.matchRooms.delete(matchId);
      }
    }
    
    this.logger.log(`Client ${client.id} left match ${matchId}`);
    
    return { success: true, matchId };
  }

  // Server-side methods to emit events
  emitMatchEvent(matchId: string, event: any) {
    this.server.to(`match:${matchId}`).emit('matchEvent', event);
    this.logger.log(`Emitted match event to match ${matchId}`);
  }

  emitMatchStatusUpdate(matchId: string, status: string) {
    this.server.to(`match:${matchId}`).emit('matchStatusUpdate', { matchId, status });
    this.logger.log(`Emitted status update for match ${matchId}: ${status}`);
  }

  emitScoreUpdate(matchId: string, homeScore: number, awayScore: number) {
    this.server.to(`match:${matchId}`).emit('scoreUpdate', { matchId, homeScore, awayScore });
    this.logger.log(`Emitted score update for match ${matchId}: ${homeScore}-${awayScore}`);
  }

  emitMatchTime(matchId: string, minute: number) {
    this.server.to(`match:${matchId}`).emit('matchTime', { matchId, minute });
  }
}
