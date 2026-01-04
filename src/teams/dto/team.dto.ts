import { IsString, IsUUID, IsOptional, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTeamDto {
  @ApiProperty({ example: 'Red Dragons' })
  @IsString()
  name: string;

  @ApiProperty()
  @IsUUID()
  sportId: string;

  @ApiProperty()
  @IsUUID()
  captainId: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  logoUrl?: string;
}

export class UpdateTeamDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  logoUrl?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  captainId?: string;
}

export class AddPlayerDto {
  @ApiProperty()
  @IsUUID()
  playerId: string;
}

export class RemovePlayerDto {
  @ApiProperty()
  @IsUUID()
  playerId: string;
}
