import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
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
import { SiteSettingsService } from './site-settings.service';
import { UpsertSettingDto } from './dto/upsert-setting.dto';

const P = PermissionSubject.SITE_SETTINGS;
const actor = (req: Request, userId?: string): ActorContext => ({
  userId: userId ?? null,
  ip: req.ip ?? null,
  userAgent: req.headers['user-agent'] ?? null,
});

@ApiTags('Site Settings')
@Controller('site-settings')
export class SiteSettingsController {
  constructor(private readonly settings: SiteSettingsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Public bundle of all site settings (keyed JSON)' })
  bundle() {
    return this.settings.getPublicBundle();
  }
}

@ApiTags('Admin · Site Settings')
@Controller('admin/site-settings')
export class AdminSiteSettingsController {
  constructor(private readonly settings: SiteSettingsService) {}

  @Get()
  @RequirePermissions({ action: PermissionAction.READ, subject: P })
  list() {
    return this.settings.listAll();
  }

  @Get(':key')
  @RequirePermissions({ action: PermissionAction.READ, subject: P })
  get(@Param('key') key: string) {
    return this.settings.get(key);
  }

  @Put(':key')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: P })
  @ApiOperation({ summary: 'Create or update a setting by key' })
  upsert(
    @Param('key') key: string,
    @Body() dto: UpsertSettingDto,
    @Req() req: Request,
    @CurrentUser('id') uid: string,
  ) {
    return this.settings.upsert(key, dto.value, actor(req, uid));
  }

  @Delete(':key')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions({ action: PermissionAction.DELETE, subject: P })
  remove(@Param('key') key: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.settings.remove(key, actor(req, uid));
  }
}
