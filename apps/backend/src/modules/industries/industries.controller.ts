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
import { IndustriesService } from './industries.service';
import { CreateIndustryDto, UpdateIndustryDto, QueryIndustryDto } from './dto/industry.dto';
import { CreateIndustryPageDto, UpdateIndustryPageDto } from './dto/industry-page.dto';

const P = PermissionSubject.INDUSTRY;

function actor(req: Request, userId?: string): ActorContext {
  return { userId: userId ?? null, ip: req.ip ?? null, userAgent: req.headers['user-agent'] ?? null };
}

@ApiTags('Industries')
@Controller('industries')
export class IndustriesController {
  constructor(private readonly industries: IndustriesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List published industry pages (public, cached)' })
  listPages(@Query() query: QueryIndustryDto) {
    return this.industries.listPublicPages(query);
  }

  @Public()
  @Get('cards')
  @ApiOperation({ summary: 'List published industry cards (homepage strip)' })
  listCards(@Query() query: QueryIndustryDto) {
    return this.industries.listPublicCards(query);
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'Get a published industry page by slug (public)' })
  getPage(@Param('slug') slug: string) {
    return this.industries.getPublicPage(slug);
  }
}

@ApiTags('Admin · Industries')
@Controller('admin/industries')
export class AdminIndustriesController {
  constructor(private readonly industries: IndustriesService) {}

  // ── pages ────────────────────────────────────────────────────────────────────

  @Get()
  @RequirePermissions({ action: PermissionAction.READ, subject: P })
  listPages(@Query() query: QueryIndustryDto) {
    return this.industries.listPages(query);
  }

  @Get('pages/:id')
  @RequirePermissions({ action: PermissionAction.READ, subject: P })
  getPage(@Param('id') id: string) {
    return this.industries.getPage(id);
  }

  @Post()
  @RequirePermissions({ action: PermissionAction.CREATE, subject: P })
  createPage(@Body() dto: CreateIndustryPageDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.industries.createPage(dto, actor(req, uid));
  }

  @Patch('pages/:id')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: P })
  updatePage(
    @Param('id') id: string,
    @Body() dto: UpdateIndustryPageDto,
    @Req() req: Request,
    @CurrentUser('id') uid: string,
  ) {
    return this.industries.updatePage(id, dto, actor(req, uid));
  }

  @Post('pages/:id/publish')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.PUBLISH, subject: P })
  publishPage(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.industries.setPageStatus(id, 'PUBLISHED', actor(req, uid));
  }

  @Post('pages/:id/archive')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.ARCHIVE, subject: P })
  archivePage(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.industries.setPageStatus(id, 'ARCHIVED', actor(req, uid));
  }

  @Delete('pages/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions({ action: PermissionAction.DELETE, subject: P })
  removePage(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.industries.removePage(id, actor(req, uid));
  }

  // ── cards ────────────────────────────────────────────────────────────────────

  @Get('cards')
  @RequirePermissions({ action: PermissionAction.READ, subject: P })
  listCards(@Query() query: QueryIndustryDto) {
    return this.industries.listCards(query);
  }

  @Post('cards')
  @RequirePermissions({ action: PermissionAction.CREATE, subject: P })
  createCard(@Body() dto: CreateIndustryDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.industries.createCard(dto, actor(req, uid));
  }

  @Patch('cards/:id')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: P })
  updateCard(
    @Param('id') id: string,
    @Body() dto: UpdateIndustryDto,
    @Req() req: Request,
    @CurrentUser('id') uid: string,
  ) {
    return this.industries.updateCard(id, dto, actor(req, uid));
  }

  @Post('cards/bulk')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: P })
  bulkCards(@Body() dto: BulkActionDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.industries.bulkCards(dto.action, dto.ids, actor(req, uid));
  }

  @Delete('cards/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions({ action: PermissionAction.DELETE, subject: P })
  removeCard(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.industries.removeCard(id, actor(req, uid));
  }
}
