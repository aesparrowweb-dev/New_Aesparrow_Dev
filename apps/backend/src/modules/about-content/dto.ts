import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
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

/** About-page section: heading + list of paragraph strings. */
export class CreateAboutSectionDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  heading!: string;

  @ApiProperty({ type: [String], description: 'Paragraph strings' })
  @IsArray()
  @IsString({ each: true })
  description!: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  imageUrl?: string;

  @ApiPropertyOptional({ enum: ContentStatus, default: ContentStatus.DRAFT })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;
}
export class UpdateAboutSectionDto extends PartialType(CreateAboutSectionDto) {}

/** "Why choose us" reason item. */
export class CreateWhyChooseDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  title!: string;

  @ApiProperty()
  @IsString()
  @MinLength(5)
  description!: string;

  @ApiPropertyOptional({ default: 'bi bi-check-lg' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  iconClass?: string;

  @ApiPropertyOptional({ minimum: 0, default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  displayOrder?: number;

  @ApiPropertyOptional({ enum: ContentStatus, default: ContentStatus.DRAFT })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;
}
export class UpdateWhyChooseDto extends PartialType(CreateWhyChooseDto) {}
