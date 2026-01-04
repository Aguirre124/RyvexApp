import { IsEmail, IsString, IsEnum, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @ApiProperty({ enum: ['ADMIN', 'PLAYER', 'CAPTAIN', 'VENUE_MANAGER'] })
  @IsEnum(['ADMIN', 'PLAYER', 'CAPTAIN', 'VENUE_MANAGER'])
  @IsOptional()
  role?: string;
}

export class UpdateUserDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  avatar?: string;
}

export class UpdateUserRoleDto {
  @ApiProperty({ enum: ['ADMIN', 'PLAYER', 'CAPTAIN', 'VENUE_MANAGER'], description: 'New role for the user' })
  @IsEnum(['ADMIN', 'PLAYER', 'CAPTAIN', 'VENUE_MANAGER'])
  role: string;
}
