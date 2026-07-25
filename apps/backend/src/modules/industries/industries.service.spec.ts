import { NotFoundException } from '@nestjs/common';
import { ContentStatus } from '@aesparrow/types';
import { IndustriesService } from './industries.service';
import { IndustriesRepository } from './industries.repository';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../audit/audit.service';

describe('IndustriesService', () => {
  let service: IndustriesService;
  let repo: jest.Mocked<Partial<IndustriesRepository>>;
  let cache: jest.Mocked<Partial<RedisService>>;
  let audit: jest.Mocked<Partial<AuditService>>;

  beforeEach(() => {
    repo = {
      pageSlugExists: jest.fn(),
      createPage: jest.fn(),
      findPageById: jest.fn(),
      createCard: jest.fn(),
    };
    cache = { invalidatePrefix: jest.fn().mockResolvedValue(undefined) };
    audit = { record: jest.fn().mockResolvedValue(undefined) };
    service = new IndustriesService(
      repo as IndustriesRepository,
      cache as RedisService,
      audit as AuditService,
    );
  });

  it('creates an industry page with a unique slug and DRAFT default', async () => {
    (repo.pageSlugExists as jest.Mock).mockResolvedValue(false);
    (repo.createPage as jest.Mock).mockImplementation((data) => ({ id: 'p1', ...data }));

    const result = await service.createPage(
      { title: 'Financial Services', challenges: ['a'], solutions: ['b'] },
      { userId: 'u1' },
    );

    expect(result.slug).toBe('financial-services');
    expect(result.status).toBe(ContentStatus.DRAFT);
    expect(cache.invalidatePrefix).toHaveBeenCalledWith('industry:');
  });

  it('dedupes industry page slugs', async () => {
    (repo.pageSlugExists as jest.Mock).mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    (repo.createPage as jest.Mock).mockImplementation((data) => ({ id: 'p2', ...data }));

    const result = await service.createPage({ title: 'Healthcare' }, {});
    expect(result.slug).toBe('healthcare-1');
  });

  it('throws NotFound for a missing card', async () => {
    (repo.findCardById as jest.Mock) = jest.fn().mockResolvedValue(null);
    await expect(service.getCard('missing')).rejects.toBeInstanceOf(NotFoundException);
  });
});
