import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsEnum, IsInt, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';
import { ContentStatus } from '@prisma/client';

/** Homepage "what we do" service card. */
export class CreateHomeServiceDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  title!: string;

  @ApiProperty()
  @IsString()
  @MinLength(5)
  description!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  imageUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  glitchImgUrl?: string;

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
export class UpdateHomeServiceDto extends PartialType(CreateHomeServiceDto) {}

/** Homepage statistic counter (e.g. "200+ projects"). */
export class CreateProjectStatDto {
  @ApiProperty({ example: 'Projects delivered' })
  @IsString()
  @MinLength(1)
  @MaxLength(150)
  label!: string;

  @ApiProperty({ example: 200 })
  @IsInt()
  @Min(0)
  value!: number;

  @ApiPropertyOptional({ example: '+' })
  @IsOptional()
  @IsString()
  @MaxLength(5)
  suffix?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(50)
  icon?: string;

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
export class UpdateProjectStatDto extends PartialType(CreateProjectStatDto) {}
