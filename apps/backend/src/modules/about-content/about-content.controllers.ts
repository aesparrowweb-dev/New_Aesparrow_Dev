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
import { AboutSection, WhyChoose } from '@prisma/client';
import { PermissionAction, PermissionSubject } from '@aesparrow/types';
import { Public } from '../../common/decorators/public.decorator';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ContentQueryDto } from '../../common/dto/content-query.dto';
import { BulkActionDto } from '../../common/dto/bulk-action.dto';
import { ActorContext } from '../../common/types/actor-context';
import { SimpleContentService } from '../../common/crud/simple-content.service';
import {
  CreateAboutSectionDto,
  UpdateAboutSectionDto,
  CreateWhyChooseDto,
  UpdateWhyChooseDto,
} from './dto';

/** DI tokens defined here (not in the module) to avoid a module↔controller import cycle. */
export const ABOUT_SECTION_SERVICE = Symbol('ABOUT_SECTION_SERVICE');
export const WHY_CHOOSE_SERVICE = Symbol('WHY_CHOOSE_SERVICE');

const PAGE = PermissionSubject.PAGE;
const actor = (req: Request, uid?: string): ActorContext => ({
  userId: uid ?? null,
  ip: req.ip ?? null,
  userAgent: req.headers['user-agent'] ?? null,
});

// ── About sections ─────────────────────────────────────────────────────────────

@ApiTags('About · Sections')
@Controller('about/sections')
export class AboutSectionsController {
  constructor(@Inject(ABOUT_SECTION_SERVICE) private readonly svc: SimpleContentService<AboutSection>) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List published about-page sections (public)' })
  list(@Query() q: ContentQueryDto) {
    return this.svc.listPublic(q);
  }
}

@ApiTags('Admin · About Sections')
@Controller('admin/about/sections')
export class AdminAboutSectionsController {
  constructor(@Inject(ABOUT_SECTION_SERVICE) private readonly svc: SimpleContentService<AboutSection>) {}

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
  create(@Body() dto: CreateAboutSectionDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.create({ ...dto }, actor(req, uid));
  }

  @Patch(':id')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: PAGE })
  update(@Param('id') id: string, @Body() dto: UpdateAboutSectionDto, @Req() req: Request, @CurrentUser('id') uid: string) {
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

// ── Why choose us ──────────────────────────────────────────────────────────────

@ApiTags('About · Why Choose')
@Controller('about/why-choose')
export class WhyChooseController {
  constructor(@Inject(WHY_CHOOSE_SERVICE) private readonly svc: SimpleContentService<WhyChoose>) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List published "why choose us" items (public)' })
  list(@Query() q: ContentQueryDto) {
    return this.svc.listPublic(q);
  }
}

@ApiTags('Admin · Why Choose')
@Controller('admin/about/why-choose')
export class AdminWhyChooseController {
  constructor(@Inject(WHY_CHOOSE_SERVICE) private readonly svc: SimpleContentService<WhyChoose>) {}

  @Get()
  @RequirePermissions({ action: PermissionAction.READ, subject: PAGE })
  list(@Query() q: ContentQueryDto) {
    return this.svc.list(q);
  }

  @Post()
  @RequirePermissions({ action: PermissionAction.CREATE, subject: PAGE })
  create(@Body() dto: CreateWhyChooseDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.create({ ...dto }, actor(req, uid));
  }

  @Patch(':id')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: PAGE })
  update(@Param('id') id: string, @Body() dto: UpdateWhyChooseDto, @Req() req: Request, @CurrentUser('id') uid: string) {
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
