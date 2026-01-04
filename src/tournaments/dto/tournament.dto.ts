import { IsString, IsUUID, IsOptional, IsDateString, IsObject, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTournamentDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsUUID()
  sportId: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty()
  @IsDateString()
  startDate: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  rules?: any;
}

export class RegisterTeamDto {
  @ApiProperty()
  @IsUUID()
  teamId: string;
}

export class GenerateMatchesDto {
  @ApiProperty({ description: 'Generate round-robin matches' })
  roundRobin: boolean;
}
