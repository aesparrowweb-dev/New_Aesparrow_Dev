import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsEnum, IsString } from 'class-validator';

/** Status/lifecycle actions shared by every CMS list (bulk operations). */
export enum BulkAction {
  PUBLISH = 'publish',
  ARCHIVE = 'archive',
  DRAFT = 'draft',
  DELETE = 'delete',
}

export class BulkActionDto {
  @ApiProperty({ enum: BulkAction })
  @IsEnum(BulkAction)
  action!: BulkAction;

  @ApiProperty({ type: [String], description: 'Entity IDs to act on' })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  ids!: string[];
}
