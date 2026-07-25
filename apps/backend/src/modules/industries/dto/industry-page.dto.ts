import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ContentStatus } from '@prisma/client';

/** Detailed industry page (slugged), with challenges + solutions. */
export class CreateIndustryPageDto {
  @ApiProperty({ example: 'Financial Services' })
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  title!: string;

  @ApiPropertyOptional({ description: 'URL slug; auto-generated from title if omitted' })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  slug?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  imageUrl?: string;

  @ApiPropertyOptional({ type: [String], description: 'Industry-specific challenges' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  challenges?: string[];

  @ApiPropertyOptional({ type: [String], description: 'How Aesparrow solves them' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  solutions?: string[];

  @ApiPropertyOptional({ enum: ContentStatus, default: ContentStatus.DRAFT })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;
}

export class UpdateIndustryPageDto extends PartialType(CreateIndustryPageDto) {}
