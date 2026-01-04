import { IsUUID, IsOptional, IsDateString, IsNumber, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMatchDto {
  @ApiProperty()
  @IsUUID()
  sportId: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  tournamentId?: string;

  @ApiProperty()
  @IsUUID()
  homeTeamId: string;

  @ApiProperty()
  @IsUUID()
  awayTeamId: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  venueId?: string;

  @ApiProperty()
  @IsDateString()
  scheduledAt: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  duration?: number;
}

export class UpdateMatchDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  scheduledAt?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  venueId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsEnum(['SCHEDULED', 'LIVE', 'PAUSED', 'FINISHED', 'CANCELLED'])
  status?: string;
}

export class StartMatchDto {
  @ApiProperty({ required: false, description: 'Match duration in minutes', default: 90 })
  @IsOptional()
  @IsNumber()
  duration?: number;
}
