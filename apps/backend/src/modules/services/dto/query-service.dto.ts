import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsIn, IsOptional, IsString } from 'class-validator';
import { ContentStatus } from '@prisma/client';
import { PaginationQueryDto } from '../../../common/dto/pagination.dto';

export class QueryServiceDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Search over title/header/desc' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: ContentStatus, description: 'Admin only — filter by status' })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;

  @ApiPropertyOptional({ enum: ['order', 'title', 'newest'], default: 'order' })
  @IsOptional()
  @IsIn(['order', 'title', 'newest'])
  sort?: 'order' | 'title' | 'newest' = 'order';
}
