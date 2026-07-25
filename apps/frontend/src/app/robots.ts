import type { MetadataRoute } from 'next';
import { env } from '@/lib/env';

/**
 * robots.txt — explicitly welcomes AI/answer-engine crawlers (GEO/AEO) so the
 * brand can be surfaced and cited by ChatGPT, Perplexity, Google AI Overviews,
 * Claude, etc., while keeping the admin and API private. Flip any of the AI
 * user-agents to `disallow` later if the policy changes.
 */
export default function robots(): MetadataRoute.Robots {
  const aiBots = [
    'GPTBot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'PerplexityBot',
    'Perplexity-User',
    'Google-Extended',
    'ClaudeBot',
    'Claude-Web',
    'anthropic-ai',
    'Applebot-Extended',
    'CCBot',
    'meta-externalagent',
  ];

  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/admin', '/api'] },
      { userAgent: aiBots, allow: '/', disallow: ['/admin', '/api'] },
    ],
    sitemap: `${env.siteUrl}/sitemap.xml`,
    host: env.siteUrl,
  };
}
