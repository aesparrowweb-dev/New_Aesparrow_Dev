import { Injectable, NotFoundException } from '@nestjs/common';
import { SiteSetting } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { ActorContext } from '../../common/types/actor-context';

const CACHE_PREFIX = 'settings:';
const TTL = 300;

/**
 * Global, DB-driven site configuration as namespaced key/value JSON (contact
 * details, footer text, social links, feature flags, …). Editable from the
 * admin so marketing changes copy without a deploy.
 */
@Injectable()
export class SiteSettingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: RedisService,
    private readonly audit: AuditService,
  ) {}

  /** Public bundle: all settings as a single keyed object. */
  getPublicBundle(): Promise<Record<string, unknown>> {
    return this.cache.wrap(`${CACHE_PREFIX}bundle`, TTL, async () => {
      const rows = await this.prisma.siteSetting.findMany();
      return Object.fromEntries(rows.map((r) => [r.key, r.value]));
    });
  }

  async get(key: string): Promise<SiteSetting> {
    const row = await this.prisma.siteSetting.findUnique({ where: { key } });
    if (!row) throw new NotFoundException(`Setting "${key}" not found`);
    return row;
  }

  listAll(): Promise<SiteSetting[]> {
    return this.prisma.siteSetting.findMany({ orderBy: { key: 'asc' } });
  }

  async upsert(key: string, value: unknown, actor: ActorContext): Promise<SiteSetting> {
    const row = await this.prisma.siteSetting.upsert({
      where: { key },
      update: { value: value as object },
      create: { key, value: value as object },
    });
    await this.audit.record({
      userId: actor.userId,
      action: 'settings.upsert',
      entity: 'SiteSetting',
      entityId: key,
      after: { key, value },
      ip: actor.ip,
      userAgent: actor.userAgent,
    });
    await this.cache.invalidatePrefix(CACHE_PREFIX);
    return row;
  }

  async remove(key: string, actor: ActorContext): Promise<void> {
    await this.get(key);
    await this.prisma.siteSetting.delete({ where: { key } });
    await this.audit.record({
      userId: actor.userId,
      action: 'settings.delete',
      entity: 'SiteSetting',
      entityId: key,
      ip: actor.ip,
      userAgent: actor.userAgent,
    });
    await this.cache.invalidatePrefix(CACHE_PREFIX);
  }
}
