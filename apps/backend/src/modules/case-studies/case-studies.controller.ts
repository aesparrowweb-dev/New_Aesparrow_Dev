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
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { PermissionAction, PermissionSubject } from '@aesparrow/types';
import { Public } from '../../common/decorators/public.decorator';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { BulkActionDto } from '../../common/dto/bulk-action.dto';
import { ActorContext } from '../../common/types/actor-context';
import { CaseStudiesService } from './case-studies.service';
import { CreateCaseStudyDto, UpdateCaseStudyDto, QueryCaseStudyDto } from './dto';

const P = PermissionSubject.CASE_STUDY;
const actor = (req: Request, uid?: string): ActorContext => ({
  userId: uid ?? null,
  ip: req.ip ?? null,
  userAgent: req.headers['user-agent'] ?? null,
});

@ApiTags('Case Studies')
@Controller('case-studies')
export class CaseStudiesController {
  constructor(private readonly svc: CaseStudiesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List published case studies (public, cached)' })
  list(@Query() q: QueryCaseStudyDto) {
    return this.svc.listPublic(q);
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'Get a published case study by slug (public)' })
  detail(@Param('slug') slug: string) {
    return this.svc.getPublicBySlug(slug);
  }
}

@ApiTags('Admin · Case Studies')
@Controller('admin/case-studies')
export class AdminCaseStudiesController {
  constructor(private readonly svc: CaseStudiesService) {}

  @Get()
  @RequirePermissions({ action: PermissionAction.READ, subject: P })
  list(@Query() q: QueryCaseStudyDto) {
    return this.svc.list(q);
  }

  @Get(':id')
  @RequirePermissions({ action: PermissionAction.READ, subject: P })
  get(@Param('id') id: string) {
    return this.svc.get(id);
  }

  @Post()
  @RequirePermissions({ action: PermissionAction.CREATE, subject: P })
  create(@Body() dto: CreateCaseStudyDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.create(dto, actor(req, uid));
  }

  @Patch(':id')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: P })
  update(@Param('id') id: string, @Body() dto: UpdateCaseStudyDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.update(id, dto, actor(req, uid));
  }

  @Post(':id/publish')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.PUBLISH, subject: P })
  publish(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.setStatus(id, 'PUBLISHED', actor(req, uid));
  }

  @Post(':id/archive')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.ARCHIVE, subject: P })
  archive(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.setStatus(id, 'ARCHIVED', actor(req, uid));
  }

  @Post('bulk')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: P })
  bulk(@Body() dto: BulkActionDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.bulk(dto.action, dto.ids, actor(req, uid));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions({ action: PermissionAction.DELETE, subject: P })
  remove(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.remove(id, actor(req, uid));
  }
}
