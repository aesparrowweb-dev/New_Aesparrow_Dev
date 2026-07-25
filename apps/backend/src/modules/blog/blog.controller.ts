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
import { BlogService, ActorContext } from './blog.service';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { QueryBlogDto } from './dto/query-blog.dto';
import { BulkBlogActionDto } from './dto/bulk-action.dto';

const P = PermissionSubject.BLOG;

@ApiTags('Blogs')
@Controller('blogs')
export class BlogController {
  constructor(private readonly blogs: BlogService) {}

  // ── Public storefront ───────────────────────────────────────────────────────

  @Public()
  @Get()
  @ApiOperation({ summary: 'List published blogs (public, paginated, cached)' })
  listPublic(@Query() query: QueryBlogDto) {
    return this.blogs.listPublic(query);
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'Get a published blog by slug (public, cached)' })
  getPublic(@Param('slug') slug: string) {
    return this.blogs.getPublicBySlug(slug);
  }
}

@ApiTags('Admin · Blogs')
@Controller('admin/blogs')
export class AdminBlogController {
  constructor(private readonly blogs: BlogService) {}

  private actor(req: Request, userId?: string): ActorContext {
    return { userId: userId ?? null, ip: req.ip ?? null, userAgent: req.headers['user-agent'] ?? null };
  }

  @Get()
  @RequirePermissions({ action: PermissionAction.READ, subject: P })
  @ApiOperation({ summary: 'List all blogs (admin; any status)' })
  list(@Query() query: QueryBlogDto) {
    return this.blogs.listAdmin(query);
  }

  @Get(':id')
  @RequirePermissions({ action: PermissionAction.READ, subject: P })
  @ApiOperation({ summary: 'Get a blog by id (admin)' })
  get(@Param('id') id: string) {
    return this.blogs.getById(id);
  }

  @Post()
  @RequirePermissions({ action: PermissionAction.CREATE, subject: P })
  @ApiOperation({ summary: 'Create a blog (draft by default)' })
  create(@Body() dto: CreateBlogDto, @Req() req: Request, @CurrentUser('id') userId: string) {
    return this.blogs.create(dto, this.actor(req, userId));
  }

  @Patch(':id')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: P })
  @ApiOperation({ summary: 'Update a blog' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateBlogDto,
    @Req() req: Request,
    @CurrentUser('id') userId: string,
  ) {
    return this.blogs.update(id, dto, this.actor(req, userId));
  }

  @Post(':id/publish')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.PUBLISH, subject: P })
  @ApiOperation({ summary: 'Publish a blog' })
  publish(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') userId: string) {
    return this.blogs.setStatus(id, 'PUBLISHED', this.actor(req, userId));
  }

  @Post(':id/archive')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.ARCHIVE, subject: P })
  @ApiOperation({ summary: 'Archive a blog' })
  archive(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') userId: string) {
    return this.blogs.setStatus(id, 'ARCHIVED', this.actor(req, userId));
  }

  @Post(':id/draft')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: P })
  @ApiOperation({ summary: 'Move a blog back to draft' })
  draft(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') userId: string) {
    return this.blogs.setStatus(id, 'DRAFT', this.actor(req, userId));
  }

  @Post('bulk')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: P })
  @ApiOperation({ summary: 'Bulk publish/archive/draft/delete' })
  bulk(@Body() dto: BulkBlogActionDto, @Req() req: Request, @CurrentUser('id') userId: string) {
    return this.blogs.bulk(dto.action, dto.ids, this.actor(req, userId));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions({ action: PermissionAction.DELETE, subject: P })
  @ApiOperation({ summary: 'Delete a blog' })
  remove(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') userId: string) {
    return this.blogs.remove(id, this.actor(req, userId));
  }
}
