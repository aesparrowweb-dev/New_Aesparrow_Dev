import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Put,
  Req,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { PermissionAction, PermissionSubject } from '@aesparrow/types';
import { Public } from '../../common/decorators/public.decorator';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ActorContext } from '../../common/types/actor-context';
import { BannersService } from './banners.service';
import { UpsertBannerDto } from './dto';

const P = PermissionSubject.PAGE;
const actor = (req: Request, uid?: string): ActorContext => ({
  userId: uid ?? null,
  ip: req.ip ?? null,
  userAgent: req.headers['user-agent'] ?? null,
});

@ApiTags('Banners')
@Controller('banners')
export class BannersController {
  constructor(private readonly banners: BannersService) {}

  @Public()
  @Get(':key')
  @ApiOperation({ summary: 'Get a banner block by key (public, cached)' })
  async byKey(@Param('key') key: string) {
    const banner = await this.banners.getByKey(key);
    if (!banner) throw new NotFoundException('Banner not found');
    return banner;
  }
}

@ApiTags('Admin · Banners')
@Controller('admin/banners')
export class AdminBannersController {
  constructor(private readonly banners: BannersService) {}

  @Get()
  @RequirePermissions({ action: PermissionAction.READ, subject: P })
  list() {
    return this.banners.list();
  }

  @Put(':key')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: P })
  @ApiOperation({ summary: 'Create or update a banner by key' })
  upsert(@Param('key') key: string, @Body() dto: UpsertBannerDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.banners.upsert(key, dto, actor(req, uid));
  }

  @Delete(':key')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions({ action: PermissionAction.DELETE, subject: P })
  remove(@Param('key') key: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.banners.remove(key, actor(req, uid));
  }
}
