import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsArray, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateSubServiceDto {
  @ApiProperty({ example: 'Web Application Penetration Testing' })
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  title!: string;

  @ApiPropertyOptional({ description: 'Slug unique within the parent service; auto-generated if omitted' })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  slug?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  subTitle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  desc1?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  desc2?: string;

  @ApiPropertyOptional({ description: 'Sub-service image URL' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  subImgUrl?: string;

  @ApiPropertyOptional({ type: 'array', items: { type: 'string' } })
  @IsOptional()
  @IsArray()
  includes?: unknown[];

  @ApiPropertyOptional({ type: 'array', items: { type: 'string' } })
  @IsOptional()
  @IsArray()
  benefits?: unknown[];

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
