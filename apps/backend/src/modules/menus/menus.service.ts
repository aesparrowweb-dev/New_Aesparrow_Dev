import { Injectable, NotFoundException } from '@nestjs/common';
import { Menu, MenuItem, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { ActorContext } from '../../common/types/actor-context';
import {
  CreateMenuDto,
  UpdateMenuDto,
  CreateMenuItemDto,
  UpdateMenuItemDto,
} from './dto/menu.dto';

const CACHE_PREFIX = 'menu:';
const PUBLIC_TTL = 300;

type MenuWithItems = Menu & { items: MenuItem[] };

/**
 * Editable navigation. Items are returned as a nested tree (parent → children)
 * so the frontend renders header/footer menus straight from the API.
 */
@Injectable()
export class MenusService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: RedisService,
    private readonly audit: AuditService,
  ) {}

  async getPublicByLocation(location: string): Promise<unknown> {
    const key = `${CACHE_PREFIX}public:${location}`;
    return this.cache.wrap(key, PUBLIC_TTL, async () => {
      const menu = await this.prisma.menu.findUnique({
        where: { location },
        include: { items: { orderBy: { displayOrder: 'asc' } } },
      });
      if (!menu) return { location, title: null, items: [] };
      return { location: menu.location, title: menu.title, items: this.toTree(menu.items) };
    });
  }

  listAll(): Promise<MenuWithItems[]> {
    return this.prisma.menu.findMany({
      include: { items: { orderBy: { displayOrder: 'asc' } } },
      orderBy: { location: 'asc' },
    });
  }

  async getById(id: string): Promise<MenuWithItems> {
    const menu = await this.prisma.menu.findUnique({
      where: { id },
      include: { items: { orderBy: { displayOrder: 'asc' } } },
    });
    if (!menu) throw new NotFoundException('Menu not found');
    return menu;
  }

  async create(dto: CreateMenuDto, actor: ActorContext): Promise<Menu> {
    const menu = await this.prisma.menu.create({ data: { location: dto.location, title: dto.title } });
    await this.audit.record({ userId: actor.userId, action: 'menu.create', entity: 'Menu', entityId: menu.id, after: menu, ip: actor.ip, userAgent: actor.userAgent });
    await this.invalidate();
    return menu;
  }

  async update(id: string, dto: UpdateMenuDto, actor: ActorContext): Promise<Menu> {
    await this.getById(id);
    const menu = await this.prisma.menu.update({ where: { id }, data: { ...dto } });
    await this.audit.record({ userId: actor.userId, action: 'menu.update', entity: 'Menu', entityId: id, after: menu, ip: actor.ip, userAgent: actor.userAgent });
    await this.invalidate();
    return menu;
  }

  async remove(id: string, actor: ActorContext): Promise<void> {
    await this.getById(id);
    await this.prisma.menu.delete({ where: { id } });
    await this.audit.record({ userId: actor.userId, action: 'menu.delete', entity: 'Menu', entityId: id, ip: actor.ip, userAgent: actor.userAgent });
    await this.invalidate();
  }

  async addItem(menuId: string, dto: CreateMenuItemDto, actor: ActorContext): Promise<MenuItem> {
    await this.getById(menuId);
    const item = await this.prisma.menuItem.create({
      data: {
        menuId,
        label: dto.label,
        url: dto.url,
        icon: dto.icon ?? null,
        parentId: dto.parentId ?? null,
        displayOrder: dto.displayOrder ?? 0,
        isExternal: dto.isExternal ?? false,
        openInNewTab: dto.openInNewTab ?? false,
      },
    });
    await this.audit.record({ userId: actor.userId, action: 'menu.item.create', entity: 'MenuItem', entityId: item.id, after: item, ip: actor.ip, userAgent: actor.userAgent });
    await this.invalidate();
    return item;
  }

  async updateItem(itemId: string, dto: UpdateMenuItemDto, actor: ActorContext): Promise<MenuItem> {
    const existing = await this.prisma.menuItem.findUnique({ where: { id: itemId } });
    if (!existing) throw new NotFoundException('Menu item not found');
    const data: Prisma.MenuItemUpdateInput = {};
    if (dto.label !== undefined) data.label = dto.label;
    if (dto.url !== undefined) data.url = dto.url;
    if (dto.icon !== undefined) data.icon = dto.icon;
    if (dto.displayOrder !== undefined) data.displayOrder = dto.displayOrder;
    if (dto.isExternal !== undefined) data.isExternal = dto.isExternal;
    if (dto.openInNewTab !== undefined) data.openInNewTab = dto.openInNewTab;
    const item = await this.prisma.menuItem.update({ where: { id: itemId }, data });
    await this.audit.record({ userId: actor.userId, action: 'menu.item.update', entity: 'MenuItem', entityId: itemId, after: item, ip: actor.ip, userAgent: actor.userAgent });
    await this.invalidate();
    return item;
  }

  async removeItem(itemId: string, actor: ActorContext): Promise<void> {
    const existing = await this.prisma.menuItem.findUnique({ where: { id: itemId } });
    if (!existing) throw new NotFoundException('Menu item not found');
    await this.prisma.menuItem.delete({ where: { id: itemId } });
    await this.audit.record({ userId: actor.userId, action: 'menu.item.delete', entity: 'MenuItem', entityId: itemId, ip: actor.ip, userAgent: actor.userAgent });
    await this.invalidate();
  }

  private toTree(items: MenuItem[]): unknown[] {
    const byId = new Map(items.map((i) => [i.id, { ...i, children: [] as unknown[] }]));
    const roots: unknown[] = [];
    for (const item of byId.values()) {
      if (item.parentId && byId.has(item.parentId)) {
        (byId.get(item.parentId)!.children as unknown[]).push(item);
      } else {
        roots.push(item);
      }
    }
    return roots;
  }

  private invalidate(): Promise<void> {
    return this.cache.invalidatePrefix(CACHE_PREFIX);
  }
}
