import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { PermissionAction, PermissionSubject } from '@aesparrow/types';
import { Public } from '../../common/decorators/public.decorator';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { BulkActionDto } from '../../common/dto/bulk-action.dto';
import { ActorContext } from '../../common/types/actor-context';
import { CareersService, CvFile } from './careers.service';
import {
  CreateJobDto,
  UpdateJobDto,
  QueryJobDto,
  ApplyJobDto,
  QueryApplicationDto,
  UpdateApplicationStatusDto,
} from './dto';

const JOB = PermissionSubject.JOB;
const CAREER = PermissionSubject.CAREER;
const actor = (req: Request, uid?: string): ActorContext => ({
  userId: uid ?? null,
  ip: req.ip ?? null,
  userAgent: req.headers['user-agent'] ?? null,
});

interface UploadedMulterFile {
  originalname: string;
  mimetype: string;
  buffer: Buffer;
  size: number;
}

@ApiTags('Careers')
@Controller('careers')
export class CareersController {
  constructor(private readonly careers: CareersService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List open positions (public, cached)' })
  list(@Query() q: QueryJobDto) {
    return this.careers.listPublic(q);
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'Get an open position by slug (public)' })
  detail(@Param('slug') slug: string) {
    return this.careers.getPublicBySlug(slug);
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post(':slug/apply')
  @HttpCode(HttpStatus.CREATED)
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Apply to a position (public, throttled, optional CV upload)' })
  @UseInterceptors(FileInterceptor('cv'))
  apply(
    @Param('slug') slug: string,
    @Body() dto: ApplyJobDto,
    @UploadedFile() file: UploadedMulterFile | undefined,
    @Req() req: Request,
  ) {
    const cv: CvFile | undefined = file
      ? { originalName: file.originalname, mimeType: file.mimetype, buffer: file.buffer, size: file.size }
      : undefined;
    return this.careers.apply(slug, dto, cv, actor(req));
  }
}

@ApiTags('Admin · Careers')
@Controller('admin/careers')
export class AdminCareersController {
  constructor(private readonly careers: CareersService) {}

  // ── applications (declared before :id job routes) ────────────────────────────

  @Get('applications')
  @RequirePermissions({ action: PermissionAction.READ, subject: CAREER })
  listApplications(@Query() q: QueryApplicationDto) {
    return this.careers.listApplications(q);
  }

  @Patch('applications/:appId/status')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: CAREER })
  setApplicationStatus(
    @Param('appId') appId: string,
    @Body() dto: UpdateApplicationStatusDto,
    @Req() req: Request,
    @CurrentUser('id') uid: string,
  ) {
    return this.careers.setApplicationStatus(appId, dto.status, actor(req, uid));
  }

  @Delete('applications/:appId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions({ action: PermissionAction.DELETE, subject: CAREER })
  removeApplication(@Param('appId') appId: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.careers.removeApplication(appId, actor(req, uid));
  }

  // ── jobs ─────────────────────────────────────────────────────────────────────

  @Get()
  @RequirePermissions({ action: PermissionAction.READ, subject: JOB })
  list(@Query() q: QueryJobDto) {
    return this.careers.list(q);
  }

  @Get(':id')
  @RequirePermissions({ action: PermissionAction.READ, subject: JOB })
  get(@Param('id') id: string) {
    return this.careers.get(id);
  }

  @Post()
  @RequirePermissions({ action: PermissionAction.CREATE, subject: JOB })
  create(@Body() dto: CreateJobDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.careers.create(dto, actor(req, uid));
  }

  @Patch(':id')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: JOB })
  update(@Param('id') id: string, @Body() dto: UpdateJobDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.careers.update(id, dto, actor(req, uid));
  }

  @Post(':id/publish')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.PUBLISH, subject: JOB })
  publish(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.careers.setStatus(id, 'PUBLISHED', actor(req, uid));
  }

  @Post(':id/archive')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.ARCHIVE, subject: JOB })
  archive(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.careers.setStatus(id, 'ARCHIVED', actor(req, uid));
  }

  @Post('bulk')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: JOB })
  bulk(@Body() dto: BulkActionDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.careers.bulk(dto.action, dto.ids, actor(req, uid));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions({ action: PermissionAction.DELETE, subject: JOB })
  remove(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.careers.remove(id, actor(req, uid));
  }
}
