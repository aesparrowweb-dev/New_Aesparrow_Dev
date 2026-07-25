import { NotFoundException } from '@nestjs/common';
import { ContentStatus } from '@aesparrow/types';
import { BlogService } from './blog.service';
import { BlogRepository } from './blog.repository';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../audit/audit.service';

describe('BlogService', () => {
  let service: BlogService;
  let repo: jest.Mocked<Partial<BlogRepository>>;
  let cache: jest.Mocked<Partial<RedisService>>;
  let audit: jest.Mocked<Partial<AuditService>>;

  beforeEach(() => {
    repo = {
      slugExists: jest.fn(),
      create: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
    };
    cache = { invalidatePrefix: jest.fn().mockResolvedValue(undefined) };
    audit = { record: jest.fn().mockResolvedValue(undefined) };
    service = new BlogService(
      repo as BlogRepository,
      cache as RedisService,
      audit as AuditService,
    );
  });

  it('generates a unique slug when the base slug already exists', async () => {
    (repo.slugExists as jest.Mock)
      .mockResolvedValueOnce(true) // "security-101" taken
      .mockResolvedValueOnce(false); // "security-101-1" free
    (repo.create as jest.Mock).mockImplementation((data) => ({ id: 'b1', ...data }));

    const result = await service.create(
      { title: 'Security 101', description: 'long enough', category: 'Security' },
      { userId: 'u1' },
    );

    expect(result.slug).toBe('security-101-1');
    expect(audit.record).toHaveBeenCalledWith(expect.objectContaining({ action: 'blog.create' }));
    expect(cache.invalidatePrefix).toHaveBeenCalledWith('blog:');
  });

  it('defaults new blogs to DRAFT status', async () => {
    (repo.slugExists as jest.Mock).mockResolvedValue(false);
    (repo.create as jest.Mock).mockImplementation((data) => ({ id: 'b2', ...data }));

    const result = await service.create(
      { title: 'Draft Post', description: 'long enough', category: 'News' },
      {},
    );

    expect(result.status).toBe(ContentStatus.DRAFT);
  });

  it('throws NotFound when getting a missing blog', async () => {
    (repo.findById as jest.Mock).mockResolvedValue(null);
    await expect(service.getById('missing')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('records an audit entry on status change', async () => {
    (repo.findById as jest.Mock).mockResolvedValue({ id: 'b3', status: 'DRAFT' });
    (repo.update as jest.Mock).mockResolvedValue({ id: 'b3', status: 'PUBLISHED' });

    await service.setStatus('b3', ContentStatus.PUBLISHED, { userId: 'u1' });

    expect(audit.record).toHaveBeenCalledWith(expect.objectContaining({ action: 'blog.published' }));
    expect(cache.invalidatePrefix).toHaveBeenCalled();
  });
});
