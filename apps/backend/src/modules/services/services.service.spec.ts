import { NotFoundException } from '@nestjs/common';
import { ContentStatus } from '@aesparrow/types';
import { ServicesService } from './services.service';
import { ServicesRepository } from './services.repository';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../audit/audit.service';

describe('ServicesService', () => {
  let service: ServicesService;
  let repo: jest.Mocked<Partial<ServicesRepository>>;
  let cache: jest.Mocked<Partial<RedisService>>;
  let audit: jest.Mocked<Partial<AuditService>>;

  beforeEach(() => {
    repo = {
      slugExists: jest.fn(),
      subSlugExists: jest.fn(),
      create: jest.fn(),
      createSub: jest.fn(),
      findById: jest.fn(),
    };
    cache = { invalidatePrefix: jest.fn().mockResolvedValue(undefined) };
    audit = { record: jest.fn().mockResolvedValue(undefined) };
    service = new ServicesService(
      repo as ServicesRepository,
      cache as RedisService,
      audit as AuditService,
    );
  });

  it('creates a service with a unique slug and DRAFT default', async () => {
    (repo.slugExists as jest.Mock).mockResolvedValue(false);
    (repo.create as jest.Mock).mockImplementation((data) => ({ id: 's1', ...data }));

    const result = await service.create({ title: 'Penetration Testing' }, { userId: 'u1' });

    expect(result.slug).toBe('penetration-testing');
    expect(result.status).toBe(ContentStatus.DRAFT);
    expect(cache.invalidatePrefix).toHaveBeenCalledWith('service:');
  });

  it('dedupes sub-service slug within a parent', async () => {
    (repo.findById as jest.Mock).mockResolvedValue({ id: 's1' });
    (repo.subSlugExists as jest.Mock)
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(false);
    (repo.createSub as jest.Mock).mockImplementation((data) => ({ id: 'ss1', ...data }));

    const result = await service.createSub('s1', { title: 'Web App Testing' }, {});

    expect(result.slug).toBe('web-app-testing-1');
  });

  it('throws NotFound creating a sub-service under a missing parent', async () => {
    (repo.findById as jest.Mock).mockResolvedValue(null);
    await expect(service.createSub('missing', { title: 'X' }, {})).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
