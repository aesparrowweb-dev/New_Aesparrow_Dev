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
import { ServicesService } from './services.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { QueryServiceDto } from './dto/query-service.dto';
import { CreateSubServiceDto } from './dto/create-sub-service.dto';
import { UpdateSubServiceDto } from './dto/update-sub-service.dto';

const P = PermissionSubject.SERVICE;

function actor(req: Request, userId?: string): ActorContext {
  return { userId: userId ?? null, ip: req.ip ?? null, userAgent: req.headers['user-agent'] ?? null };
}

@ApiTags('Services')
@Controller('services')
export class ServicesController {
  constructor(private readonly services: ServicesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List published services with their sub-services (public, cached)' })
  list(@Query() query: QueryServiceDto) {
    return this.services.listPublic(query);
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'Get a published service by slug, including sub-services (public)' })
  detail(@Param('slug') slug: string) {
    return this.services.getPublicBySlug(slug);
  }

  @Public()
  @Get(':slug/:subSlug')
  @ApiOperation({ summary: 'Get a published sub-service by slugs (public)' })
  subDetail(@Param('slug') slug: string, @Param('subSlug') subSlug: string) {
    return this.services.getPublicSubService(slug, subSlug);
  }
}

@ApiTags('Admin · Services')
@Controller('admin/services')
export class AdminServicesController {
  constructor(private readonly services: ServicesService) {}

  @Get()
  @RequirePermissions({ action: PermissionAction.READ, subject: P })
  @ApiOperation({ summary: 'List all services (admin; any status)' })
  list(@Query() query: QueryServiceDto) {
    return this.services.listAdmin(query);
  }

  @Get(':id')
  @RequirePermissions({ action: PermissionAction.READ, subject: P })
  get(@Param('id') id: string) {
    return this.services.getById(id);
  }

  @Post()
  @RequirePermissions({ action: PermissionAction.CREATE, subject: P })
  create(@Body() dto: CreateServiceDto, @Req() req: Request, @CurrentUser('id') userId: string) {
    return this.services.create(dto, actor(req, userId));
  }

  @Patch(':id')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: P })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateServiceDto,
    @Req() req: Request,
    @CurrentUser('id') userId: string,
  ) {
    return this.services.update(id, dto, actor(req, userId));
  }

  @Post(':id/publish')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.PUBLISH, subject: P })
  publish(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') userId: string) {
    return this.services.setStatus(id, 'PUBLISHED', actor(req, userId));
  }

  @Post(':id/archive')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.ARCHIVE, subject: P })
  archive(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') userId: string) {
    return this.services.setStatus(id, 'ARCHIVED', actor(req, userId));
  }

  @Post(':id/draft')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: P })
  draft(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') userId: string) {
    return this.services.setStatus(id, 'DRAFT', actor(req, userId));
  }

  @Post('bulk')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: P })
  bulk(@Body() dto: BulkActionDto, @Req() req: Request, @CurrentUser('id') userId: string) {
    return this.services.bulk(dto.action, dto.ids, actor(req, userId));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions({ action: PermissionAction.DELETE, subject: P })
  remove(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') userId: string) {
    return this.services.remove(id, actor(req, userId));
  }

  // ── nested sub-services ──────────────────────────────────────────────────────

  @Post(':serviceId/sub-services')
  @RequirePermissions({ action: PermissionAction.CREATE, subject: P })
  @ApiOperation({ summary: 'Add a sub-service to a service' })
  createSub(
    @Param('serviceId') serviceId: string,
    @Body() dto: CreateSubServiceDto,
    @Req() req: Request,
    @CurrentUser('id') userId: string,
  ) {
    return this.services.createSub(serviceId, dto, actor(req, userId));
  }

  @Patch('sub-services/:subId')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: P })
  @ApiOperation({ summary: 'Update a sub-service' })
  updateSub(
    @Param('subId') subId: string,
    @Body() dto: UpdateSubServiceDto,
    @Req() req: Request,
    @CurrentUser('id') userId: string,
  ) {
    return this.services.updateSub(subId, dto, actor(req, userId));
  }

  @Delete('sub-services/:subId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions({ action: PermissionAction.DELETE, subject: P })
  @ApiOperation({ summary: 'Delete a sub-service' })
  removeSub(@Param('subId') subId: string, @Req() req: Request, @CurrentUser('id') userId: string) {
    return this.services.removeSub(subId, actor(req, userId));
  }
}
