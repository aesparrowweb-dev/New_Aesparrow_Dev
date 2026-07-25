import { env } from '@/lib/env';
import { SITE_INFO } from './site-info';

/**
 * Schema.org JSON-LD builders. Rich, consistent structured data is the single
 * biggest lever for:
 *   • SEO   — rich results (breadcrumbs, FAQ, ratings, sitelinks search box)
 *   • AEO   — answer engines (Google AI Overviews, Bing) lift structured Q&A
 *   • GEO   — LLMs (ChatGPT, Perplexity, Claude) cite well-structured entities
 *
 * Every page should emit the smallest set that describes it: Organization +
 * WebSite site-wide, then Service / Article / FAQPage / BreadcrumbList per page.
 */

const site = env.siteUrl;

export const organizationLd = {
  '@context': 'https://schema.org',
  '@type': ['Organization', 'ProfessionalService'],
  '@id': `${site}/#organization`,
  name: SITE_INFO.legalName,
  alternateName: SITE_INFO.shortName,
  url: site,
  logo: `${site}/images/logo.png`,
  image: `${site}/images/logo.png`,
  description: SITE_INFO.description,
  email: SITE_INFO.email,
  telephone: SITE_INFO.phone,
  address: { '@type': 'PostalAddress', ...SITE_INFO.address },
  areaServed: SITE_INFO.areaServed,
  knowsAbout: SITE_INFO.knowsAbout,
  sameAs: SITE_INFO.sameAs,
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'sales',
    email: SITE_INFO.email,
    telephone: SITE_INFO.phone,
    availableLanguage: ['en'],
  },
};

export const websiteLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${site}/#website`,
  url: site,
  name: SITE_INFO.name,
  publisher: { '@id': `${site}/#organization` },
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: `${site}/blogs?q={search_term_string}` },
    'query-input': 'required name=search_term_string',
  },
};

export function serviceLd(input: {
  name: string;
  description: string;
  slug: string;
  image?: string | null;
  subServices?: { title: string; slug: string }[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: input.name,
    description: input.description,
    url: `${site}/services/${input.slug}`,
    ...(input.image ? { image: input.image.startsWith('http') ? input.image : `${site}${input.image}` } : {}),
    provider: { '@id': `${site}/#organization` },
    areaServed: SITE_INFO.areaServed,
    ...(input.subServices && input.subServices.length
      ? {
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: `${input.name} offerings`,
            itemListElement: input.subServices.map((s) => ({
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: s.title,
                url: `${site}/services/${input.slug}/${s.slug}`,
              },
            })),
          },
        }
      : {}),
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: `${site}${it.path}`,
    })),
  };
}

export function faqPageLd(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
}

export function articleLd(input: {
  title: string;
  description: string;
  slug: string;
  image?: string | null;
  datePublished?: string;
  dateModified?: string;
  authorName?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: input.title,
    description: input.description,
    url: `${site}/blogs/${input.slug}`,
    mainEntityOfPage: `${site}/blogs/${input.slug}`,
    ...(input.image ? { image: input.image.startsWith('http') ? input.image : `${site}${input.image}` } : {}),
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    dateModified: input.dateModified ?? input.datePublished,
    author: { '@type': 'Organization', name: SITE_INFO.name, '@id': `${site}/#organization` },
    publisher: { '@id': `${site}/#organization` },
  };
}

/** Serialise a JSON-LD object for a <script type="application/ld+json"> tag. */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data);
}
