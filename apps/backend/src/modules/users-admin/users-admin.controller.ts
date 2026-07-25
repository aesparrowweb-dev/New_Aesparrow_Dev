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
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ActorContext } from '../../common/types/actor-context';
import { UsersAdminService } from './users-admin.service';
import { CreateUserDto, UpdateUserDto, QueryUserDto } from './dto';

const actor = (req: Request, uid?: string): ActorContext => ({
  userId: uid ?? null,
  ip: req.ip ?? null,
  userAgent: req.headers['user-agent'] ?? null,
});

@ApiTags('Admin · Users')
@Controller('admin/users')
export class UsersAdminController {
  constructor(private readonly users: UsersAdminService) {}

  @Get()
  @RequirePermissions({ action: PermissionAction.READ, subject: PermissionSubject.USER })
  @ApiOperation({ summary: 'List admin users (paginated, searchable)' })
  list(@Query() q: QueryUserDto) {
    return this.users.list(q);
  }

  @Get(':id')
  @RequirePermissions({ action: PermissionAction.READ, subject: PermissionSubject.USER })
  get(@Param('id') id: string) {
    return this.users.get(id);
  }

  @Post()
  @RequirePermissions({ action: PermissionAction.CREATE, subject: PermissionSubject.USER })
  @ApiOperation({ summary: 'Create an admin user with roles' })
  create(@Body() dto: CreateUserDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.users.create(dto, actor(req, uid));
  }

  @Patch(':id')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: PermissionSubject.USER })
  @ApiOperation({ summary: 'Update a user (name, active status, roles)' })
  update(@Param('id') id: string, @Body() dto: UpdateUserDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.users.update(id, dto, actor(req, uid));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions({ action: PermissionAction.DELETE, subject: PermissionSubject.USER })
  remove(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.users.remove(id, actor(req, uid));
  }
}

@ApiTags('Admin · Roles')
@Controller('admin/roles')
export class RolesAdminController {
  constructor(private readonly users: UsersAdminService) {}

  @Get()
  @RequirePermissions({ action: PermissionAction.READ, subject: PermissionSubject.ROLE })
  @ApiOperation({ summary: 'List roles with their permissions' })
  list() {
    return this.users.listRoles();
  }
}
