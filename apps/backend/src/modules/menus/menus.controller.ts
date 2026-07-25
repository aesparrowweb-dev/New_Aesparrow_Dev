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
  Req,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { PermissionAction, PermissionSubject } from '@aesparrow/types';
import { Public } from '../../common/decorators/public.decorator';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ActorContext } from '../../common/types/actor-context';
import { MenusService } from './menus.service';
import {
  CreateMenuDto,
  UpdateMenuDto,
  CreateMenuItemDto,
  UpdateMenuItemDto,
} from './dto/menu.dto';

const P = PermissionSubject.MENU;
const actor = (req: Request, userId?: string): ActorContext => ({
  userId: userId ?? null,
  ip: req.ip ?? null,
  userAgent: req.headers['user-agent'] ?? null,
});

@ApiTags('Menus')
@Controller('menus')
export class MenusController {
  constructor(private readonly menus: MenusService) {}

  @Public()
  @Get(':location')
  @ApiOperation({ summary: 'Get a navigation menu (nested tree) by location' })
  byLocation(@Param('location') location: string) {
    return this.menus.getPublicByLocation(location);
  }
}

@ApiTags('Admin · Menus')
@Controller('admin/menus')
export class AdminMenusController {
  constructor(private readonly menus: MenusService) {}

  @Get()
  @RequirePermissions({ action: PermissionAction.READ, subject: P })
  list() {
    return this.menus.listAll();
  }

  @Get(':id')
  @RequirePermissions({ action: PermissionAction.READ, subject: P })
  get(@Param('id') id: string) {
    return this.menus.getById(id);
  }

  @Post()
  @RequirePermissions({ action: PermissionAction.CREATE, subject: P })
  create(@Body() dto: CreateMenuDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.menus.create(dto, actor(req, uid));
  }

  @Patch(':id')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: P })
  update(@Param('id') id: string, @Body() dto: UpdateMenuDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.menus.update(id, dto, actor(req, uid));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions({ action: PermissionAction.DELETE, subject: P })
  remove(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.menus.remove(id, actor(req, uid));
  }

  @Post(':id/items')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: P })
  addItem(@Param('id') id: string, @Body() dto: CreateMenuItemDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.menus.addItem(id, dto, actor(req, uid));
  }

  @Patch('items/:itemId')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: P })
  updateItem(@Param('itemId') itemId: string, @Body() dto: UpdateMenuItemDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.menus.updateItem(itemId, dto, actor(req, uid));
  }

  @Delete('items/:itemId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions({ action: PermissionAction.DELETE, subject: P })
  removeItem(@Param('itemId') itemId: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.menus.removeItem(itemId, actor(req, uid));
  }
}
