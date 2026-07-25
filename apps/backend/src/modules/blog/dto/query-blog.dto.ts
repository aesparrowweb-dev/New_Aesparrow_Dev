import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsIn, IsOptional, IsString } from 'class-validator';
import { ContentStatus } from '@prisma/client';
import { PaginationQueryDto } from '../../../common/dto/pagination.dto';

export class QueryBlogDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Full-text search over title/description/category' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: 'Filter by category' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ enum: ContentStatus, description: 'Admin only — filter by status' })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;

  @ApiPropertyOptional({ enum: ['newest', 'oldest', 'title'], default: 'newest' })
  @IsOptional()
  @IsIn(['newest', 'oldest', 'title'])
  sort?: 'newest' | 'oldest' | 'title' = 'newest';
}
