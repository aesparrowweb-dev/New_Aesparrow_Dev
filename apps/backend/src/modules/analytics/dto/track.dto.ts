import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsObject, IsOptional, IsString, MaxLength } from 'class-validator';

/** A single page view reported by the first-party tracker. */
export class TrackPageViewDto {
  @ApiProperty({ example: '/services/penetration-testing' })
  @IsString()
  @MaxLength(2048)
  path!: string;

  @ApiProperty({ description: 'Hashed, anonymous session id (no PII)' })
  @IsString()
  @MaxLength(128)
  sessionId!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2048)
  referrer?: string;

  @ApiPropertyOptional({ enum: ['mobile', 'tablet', 'desktop'] })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  device?: string;
}

/** An arbitrary product/marketing event (cta_click, form_submit, …). */
export class TrackEventDto {
  @ApiProperty({ example: 'cta_click' })
  @IsString()
  @MaxLength(120)
  name!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2048)
  path?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(128)
  sessionId?: string;

  @ApiPropertyOptional({ type: 'object', additionalProperties: true })
  @IsOptional()
  @IsObject()
  props?: Record<string, unknown>;
}
