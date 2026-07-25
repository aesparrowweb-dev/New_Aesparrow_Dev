import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsIn, IsOptional, IsString } from 'class-validator';
import { ContentStatus } from '@prisma/client';
import { PaginationQueryDto } from './pagination.dto';

/** Generic list query reused by every flat content module. */
export class ContentQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Full-text search over the module search fields' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: ContentStatus, description: 'Admin only — filter by status' })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;

  @ApiPropertyOptional({ enum: ['order', 'newest', 'oldest'], default: 'order' })
  @IsOptional()
  @IsIn(['order', 'newest', 'oldest'])
  sort?: 'order' | 'newest' | 'oldest' = 'order';
}
