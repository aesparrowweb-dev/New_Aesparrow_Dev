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
import { AesparrowService, VaptService } from '@prisma/client';
import { PermissionAction, PermissionSubject } from '@aesparrow/types';
import { Public } from '../../common/decorators/public.decorator';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ContentQueryDto } from '../../common/dto/content-query.dto';
import { BulkActionDto } from '../../common/dto/bulk-action.dto';
import { ActorContext } from '../../common/types/actor-context';
import { SimpleContentService } from '../../common/crud/simple-content.service';
import {
  CreateVaptServiceDto,
  UpdateVaptServiceDto,
  CreateOfferingDto,
  UpdateOfferingDto,
} from './dto';

/** DI tokens defined here (not in the module) to avoid a module↔controller import cycle. */
export const VAPT_SERVICE = Symbol('VAPT_SERVICE');
export const OFFERING_SERVICE = Symbol('OFFERING_SERVICE');

const PAGE = PermissionSubject.PAGE;
const actor = (req: Request, uid?: string): ActorContext => ({
  userId: uid ?? null,
  ip: req.ip ?? null,
  userAgent: req.headers['user-agent'] ?? null,
});

// ── VAPT services ───────────────────────────────────────────────────────────

@ApiTags('Home · VAPT Services')
@Controller('home/vapt-services')
export class VaptServicesController {
  constructor(@Inject(VAPT_SERVICE) private readonly svc: SimpleContentService<VaptService>) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List published VAPT services (public, cached)' })
  list(@Query() q: ContentQueryDto) {
    return this.svc.listPublic(q);
  }
}

@ApiTags('Admin · VAPT Services')
@Controller('admin/home/vapt-services')
export class AdminVaptServicesController {
  constructor(@Inject(VAPT_SERVICE) private readonly svc: SimpleContentService<VaptService>) {}

  @Get()
  @RequirePermissions({ action: PermissionAction.READ, subject: PAGE })
  list(@Query() q: ContentQueryDto) {
    return this.svc.list(q);
  }

  @Post()
  @RequirePermissions({ action: PermissionAction.CREATE, subject: PAGE })
  create(@Body() dto: CreateVaptServiceDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.create({ ...dto }, actor(req, uid));
  }

  @Patch(':id')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: PAGE })
  update(@Param('id') id: string, @Body() dto: UpdateVaptServiceDto, @Req() req: Request, @CurrentUser('id') uid: string) {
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

// ── Offerings (AesparrowService) ────────────────────────────────────────────

@ApiTags('Home · Offerings')
@Controller('home/offerings')
export class OfferingsController {
  constructor(@Inject(OFFERING_SERVICE) private readonly svc: SimpleContentService<AesparrowService>) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List "what we offer" items (public, cached)' })
  list(@Query() q: ContentQueryDto) {
    return this.svc.listPublic(q);
  }
}

@ApiTags('Admin · Offerings')
@Controller('admin/home/offerings')
export class AdminOfferingsController {
  constructor(@Inject(OFFERING_SERVICE) private readonly svc: SimpleContentService<AesparrowService>) {}

  @Get()
  @RequirePermissions({ action: PermissionAction.READ, subject: PAGE })
  list(@Query() q: ContentQueryDto) {
    return this.svc.list(q);
  }

  @Post()
  @RequirePermissions({ action: PermissionAction.CREATE, subject: PAGE })
  create(@Body() dto: CreateOfferingDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.create({ ...dto }, actor(req, uid));
  }

  @Patch(':id')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: PAGE })
  update(@Param('id') id: string, @Body() dto: UpdateOfferingDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.update(id, { ...dto }, actor(req, uid));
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
