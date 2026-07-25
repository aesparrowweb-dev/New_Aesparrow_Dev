import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { ContentStatus } from '@prisma/client';

export class CreateServiceDto {
  @ApiProperty({ example: 'Penetration Testing' })
  @IsString()
  @MinLength(3)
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
  @MaxLength(255)
  headerTitle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  desc1?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  desc2?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  conclusion?: string;

  @ApiPropertyOptional({ description: 'Main banner image URL' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  mainBannerUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  whyChooseTitle?: string;

  @ApiPropertyOptional({ type: 'array', items: { type: 'object' }, description: 'Why-choose items' })
  @IsOptional()
  @IsArray()
  whyChoose?: unknown[];

  @ApiPropertyOptional({ type: 'array', items: { type: 'object' }, description: 'Rich titled sections' })
  @IsOptional()
  @IsArray()
  sections?: unknown[];

  @ApiPropertyOptional({ type: 'array', items: { type: 'object' }, description: 'FAQ items [{question, answer}]' })
  @IsOptional()
  @IsArray()
  faqs?: unknown[];

  @ApiPropertyOptional({ minimum: 0, default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  displayOrder?: number;

  @ApiPropertyOptional({ enum: ContentStatus, default: ContentStatus.DRAFT })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  metaTitle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  metaDescription?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  metaKeywords?: string;
}
