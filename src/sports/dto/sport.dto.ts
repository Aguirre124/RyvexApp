import { IsString, IsBoolean, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSportDto {
  @ApiProperty({ example: 'Football' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'football' })
  @IsString()
  code: string;

  @ApiProperty({ required: false, description: 'Sport-specific rules in JSON format' })
  @IsOptional()
  @IsObject()
  rules?: any;
}

export class UpdateSportDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  rules?: any;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
