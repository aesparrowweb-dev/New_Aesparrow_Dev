import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsEnum, IsInt, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';
import { ContentStatus } from '@prisma/client';

export class CreateFaqDto {
  @ApiProperty()
  @IsString()
  @MinLength(5)
  @MaxLength(300)
  question!: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  answer!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  category?: string;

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
export class UpdateFaqDto extends PartialType(CreateFaqDto) {}
