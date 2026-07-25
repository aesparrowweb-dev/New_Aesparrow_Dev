import { Injectable, NotFoundException } from '@nestjs/common';
import { Banner } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { ActorContext } from '../../common/types/actor-context';
import { UpsertBannerDto } from './dto';

const PREFIX = 'banner:';
const TTL = 300;

/** Keyed hero/banner blocks (e.g. "home_hero", "about_hero") — DB-driven copy + imagery. */
@Injectable()
export class BannersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: RedisService,
    private readonly audit: AuditService,
  ) {}

  getByKey(key: string): Promise<Banner | null> {
    return this.cache.wrap(`${PREFIX}${key}`, TTL, () => this.prisma.banner.findUnique({ where: { key } }));
  }

  list(): Promise<Banner[]> {
    return this.prisma.banner.findMany({ orderBy: { key: 'asc' } });
  }

  async get(key: string): Promise<Banner> {
    const banner = await this.prisma.banner.findUnique({ where: { key } });
    if (!banner) throw new NotFoundException('Banner not found');
    return banner;
  }

  async upsert(key: string, dto: UpsertBannerDto, actor: ActorContext): Promise<Banner> {
    const data = {
      title: dto.title ?? null,
      subtitle: dto.subtitle ?? null,
      description: dto.description ?? null,
      bannerImageUrl: dto.bannerImageUrl ?? null,
      mobileBannerImgUrl: dto.mobileBannerImgUrl ?? null,
      metaTitle: dto.metaTitle ?? null,
      metaDescription: dto.metaDescription ?? null,
      metaKeywords: dto.metaKeywords ?? null,
    };
    const banner = await this.prisma.banner.upsert({
      where: { key },
      update: data,
      create: { key, ...data },
    });
    await this.audit.record({
      userId: actor.userId,
      action: 'banner.upsert',
      entity: 'Banner',
      entityId: key,
      after: data,
      ip: actor.ip,
      userAgent: actor.userAgent,
    });
    await this.cache.invalidatePrefix(PREFIX);
    return banner;
  }

  async remove(key: string, actor: ActorContext): Promise<void> {
    await this.get(key);
    await this.prisma.banner.delete({ where: { key } });
    await this.audit.record({ userId: actor.userId, action: 'banner.delete', entity: 'Banner', entityId: key, ip: actor.ip, userAgent: actor.userAgent });
    await this.cache.invalidatePrefix(PREFIX);
  }
}
