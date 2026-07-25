import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateMenuDto {
  @ApiProperty({ example: 'header', description: 'Unique location key (header, footer, …)' })
  @IsString()
  @MaxLength(50)
  location!: string;

  @ApiProperty({ example: 'Main Navigation' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  title!: string;
}

export class UpdateMenuDto extends PartialType(CreateMenuDto) {}

export class CreateMenuItemDto {
  @ApiProperty({ example: 'Services' })
  @IsString()
  @MaxLength(120)
  label!: string;

  @ApiProperty({ example: '/services' })
  @IsString()
  @MaxLength(2048)
  url!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(64)
  icon?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  parentId?: string;

  @ApiPropertyOptional({ minimum: 0, default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  displayOrder?: number;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isExternal?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  openInNewTab?: boolean;
}

export class UpdateMenuItemDto extends PartialType(CreateMenuItemDto) {}
