// Static fallback for the industry pages (mirrors prisma/seed.ts), so
// /industries and /industries/[slug] always render full content even when the
// API is unreachable or unseeded. Live CMS data takes precedence when available.
import type { IndustryPage } from './industries';

const LEGACY_INDUSTRIES: Omit<IndustryPage, 'id' | 'status'>[] = [
  {
    slug: 'banking-financial-services',
    title: 'Banking & Financial Services',
    imageUrl: '/images/industries/Banking.jpg',
    challenges: [
      'Stringent regulatory requirements (PCI DSS, RBI, GDPR)',
      'High-value target for sophisticated attackers',
      'Legacy core systems integrated with modern digital channels',
    ],
    solutions: [
      'Regulatory-aligned penetration testing and audit',
      'Continuous monitoring and threat detection',
      'Secure architecture review for digital channels',
    ],
  },
  {
    slug: 'healthcare',
    title: 'Healthcare',
    imageUrl: '/images/industries/healthcare.jpeg',
    challenges: [
      'Protection of sensitive patient data (PHI)',
      'Connected medical devices expanding the attack surface',
      'Compliance with HIPAA and local data-protection law',
    ],
    solutions: [
      'PHI-focused risk assessment and data-flow mapping',
      'Medical device and IoT security testing',
      'Compliance readiness and staff awareness programmes',
    ],
  },
  {
    slug: 'ecommerce',
    title: 'E-commerce & Retail',
    imageUrl: '/images/industries/ecommerce.avif',
    challenges: [
      'Payment fraud and PCI DSS compliance',
      'Customer PII across web, mobile, and marketplaces',
      'High-availability requirements during peak seasons',
    ],
    solutions: [
      'PCI DSS readiness and payment-flow testing',
      'Web and mobile application VAPT',
      'Fraud-resistant architecture and API security review',
    ],
  },
  {
    slug: 'education',
    title: 'Education',
    imageUrl: '/images/industries/education.jpg',
    challenges: [
      'Student and staff data across sprawling legacy systems',
      'Open campus networks with BYOD everywhere',
      'Limited security budgets and staffing',
    ],
    solutions: [
      'Right-sized security programmes and vCISO support',
      'Network segmentation and wireless assessments',
      'Awareness training for staff and students',
    ],
  },
  {
    slug: 'government',
    title: 'Government & Public Sector',
    imageUrl: '/images/industries/goverment.webp',
    challenges: [
      'Nation-state and hacktivist threat exposure',
      'Strict data-sovereignty and compliance mandates',
      'Complex legacy estates and procurement cycles',
    ],
    solutions: [
      'Framework-aligned audits (CERT-In, ISO 27001, NIST)',
      'Critical-infrastructure penetration testing',
      'Incident-response planning and tabletop exercises',
    ],
  },
  {
    slug: 'manufacturing',
    title: 'Manufacturing & Industrial',
    imageUrl: '/images/industries/manufacturing.webp',
    challenges: [
      'OT/ICS environments converging with IT networks',
      'Supply-chain and third-party risk',
      'Downtime intolerance on production lines',
    ],
    solutions: [
      'OT/IT segmentation review and testing',
      'Supply-chain risk assessment',
      'Ransomware-resilience and recovery planning',
    ],
  },
  {
    slug: 'technology-saas',
    title: 'Technology & SaaS',
    imageUrl: '/images/industries/technology.jpg',
    challenges: [
      'Rapid release cycles outpacing security review',
      'Multi-tenant data isolation requirements',
      'Customer trust and security questionnaires (SOC 2, ISO 27001)',
    ],
    solutions: [
      'Security embedded into CI/CD pipelines',
      'Cloud and multi-tenant architecture assessment',
      'Certification readiness (SOC 2, ISO 27001)',
    ],
  },
];

export function fallbackIndustryList(): IndustryPage[] {
  return LEGACY_INDUSTRIES.map((i) => ({ ...i, id: i.slug, status: 'PUBLISHED' as const }));
}

export function fallbackIndustry(slug: string): IndustryPage | null {
  const ind = LEGACY_INDUSTRIES.find((i) => i.slug.toLowerCase() === slug.toLowerCase());
  return ind ? { ...ind, id: ind.slug, status: 'PUBLISHED' as const } : null;
}
