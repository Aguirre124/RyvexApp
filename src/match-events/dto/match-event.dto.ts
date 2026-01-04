import { IsUUID, IsEnum, IsOptional, IsNumber, IsObject, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMatchEventDto {
  @ApiProperty()
  @IsUUID()
  matchId: string;

  @ApiProperty({ enum: ['GOAL', 'YELLOW_CARD', 'RED_CARD', 'SUBSTITUTION', 'HALF_TIME'] })
  @IsEnum(['GOAL', 'YELLOW_CARD', 'RED_CARD', 'SUBSTITUTION', 'HALF_TIME'])
  type: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  playerId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  teamId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  minute?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  details?: any;
}

export class CancelEventDto {
  @ApiProperty()
  @IsString()
  cancelReason: string;
}
