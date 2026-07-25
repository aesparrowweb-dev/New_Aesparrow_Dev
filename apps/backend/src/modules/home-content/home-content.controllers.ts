import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { HomeService, ProjectStat } from '@prisma/client';
import { PermissionAction, PermissionSubject } from '@aesparrow/types';
import { Public } from '../../common/decorators/public.decorator';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ContentQueryDto } from '../../common/dto/content-query.dto';
import { BulkActionDto } from '../../common/dto/bulk-action.dto';
import { ActorContext } from '../../common/types/actor-context';
import { SimpleContentService } from '../../common/crud/simple-content.service';
import {
  CreateHomeServiceDto,
  UpdateHomeServiceDto,
  CreateProjectStatDto,
  UpdateProjectStatDto,
} from './dto';

/** DI tokens defined here (not in the module) to avoid a module↔controller import cycle. */
export const HOME_SERVICE = Symbol('HOME_SERVICE');
export const PROJECT_STAT_SERVICE = Symbol('PROJECT_STAT_SERVICE');

const PAGE = PermissionSubject.PAGE;
const actor = (req: Request, uid?: string): ActorContext => ({
  userId: uid ?? null,
  ip: req.ip ?? null,
  userAgent: req.headers['user-agent'] ?? null,
});

// ── Home services ──────────────────────────────────────────────────────────────

@ApiTags('Home · Services')
@Controller('home/services')
export class HomeServicesController {
  constructor(@Inject(HOME_SERVICE) private readonly svc: SimpleContentService<HomeService>) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List published home service cards (public)' })
  list(@Query() q: ContentQueryDto) {
    return this.svc.listPublic(q);
  }
}

@ApiTags('Admin · Home Services')
@Controller('admin/home/services')
export class AdminHomeServicesController {
  constructor(@Inject(HOME_SERVICE) private readonly svc: SimpleContentService<HomeService>) {}

  @Get()
  @RequirePermissions({ action: PermissionAction.READ, subject: PAGE })
  list(@Query() q: ContentQueryDto) {
    return this.svc.list(q);
  }

  @Get(':id')
  @RequirePermissions({ action: PermissionAction.READ, subject: PAGE })
  get(@Param('id') id: string) {
    return this.svc.get(id);
  }

  @Post()
  @RequirePermissions({ action: PermissionAction.CREATE, subject: PAGE })
  create(@Body() dto: CreateHomeServiceDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.create({ ...dto }, actor(req, uid));
  }

  @Patch(':id')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: PAGE })
  update(@Param('id') id: string, @Body() dto: UpdateHomeServiceDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.update(id, { ...dto }, actor(req, uid));
  }

  @Post(':id/publish')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.PUBLISH, subject: PAGE })
  publish(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.setStatus(id, 'PUBLISHED', actor(req, uid));
  }

  @Post(':id/archive')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.ARCHIVE, subject: PAGE })
  archive(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.setStatus(id, 'ARCHIVED', actor(req, uid));
  }

  @Post('bulk')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: PAGE })
  bulk(@Body() dto: BulkActionDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.bulk(dto.action, dto.ids, actor(req, uid));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions({ action: PermissionAction.DELETE, subject: PAGE })
  remove(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.remove(id, actor(req, uid));
  }
}

// ── Project stats ──────────────────────────────────────────────────────────────

@ApiTags('Home · Stats')
@Controller('home/stats')
export class ProjectStatsController {
  constructor(@Inject(PROJECT_STAT_SERVICE) private readonly svc: SimpleContentService<ProjectStat>) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List published statistics (public)' })
  list(@Query() q: ContentQueryDto) {
    return this.svc.listPublic(q);
  }
}

@ApiTags('Admin · Home Stats')
@Controller('admin/home/stats')
export class AdminProjectStatsController {
  constructor(@Inject(PROJECT_STAT_SERVICE) private readonly svc: SimpleContentService<ProjectStat>) {}

  @Get()
  @RequirePermissions({ action: PermissionAction.READ, subject: PAGE })
  list(@Query() q: ContentQueryDto) {
    return this.svc.list(q);
  }

  @Post()
  @RequirePermissions({ action: PermissionAction.CREATE, subject: PAGE })
  create(@Body() dto: CreateProjectStatDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.create({ ...dto }, actor(req, uid));
  }

  @Patch(':id')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: PAGE })
  update(@Param('id') id: string, @Body() dto: UpdateProjectStatDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.update(id, { ...dto }, actor(req, uid));
  }

  @Post(':id/publish')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.PUBLISH, subject: PAGE })
  publish(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.setStatus(id, 'PUBLISHED', actor(req, uid));
  }

  @Post(':id/archive')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.ARCHIVE, subject: PAGE })
  archive(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.setStatus(id, 'ARCHIVED', actor(req, uid));
  }

  @Post('bulk')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: PAGE })
  bulk(@Body() dto: BulkActionDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.bulk(dto.action, dto.ids, actor(req, uid));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions({ action: PermissionAction.DELETE, subject: PAGE })
  remove(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.remove(id, actor(req, uid));
  }
}
