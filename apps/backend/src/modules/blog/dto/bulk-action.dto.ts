import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsEnum, IsString } from 'class-validator';

export enum BulkBlogAction {
  PUBLISH = 'publish',
  ARCHIVE = 'archive',
  DRAFT = 'draft',
  DELETE = 'delete',
}

export class BulkBlogActionDto {
  @ApiProperty({ enum: BulkBlogAction })
  @IsEnum(BulkBlogAction)
  action!: BulkBlogAction;

  @ApiProperty({ type: [String], description: 'Blog IDs to act on' })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  ids!: string[];
}
