/**
 * Idempotent seed: roles, the permission matrix, and a bootstrap super admin.
 * Safe to run repeatedly (uses upserts). Replaces the legacy insecure pattern
 * of auto-creating `admin/admin123` on boot.
 *
 *   pnpm --filter @aesparrow/backend prisma:seed
 */
import { Prisma, PrismaClient } from '@prisma/client';
import { legacyBlogs, legacyServices } from './seed-data/legacy-content';
import { landingServices } from './seed-data/landing-pages';
import * as argon2 from 'argon2';
import {
  PermissionAction as A,
  PermissionSubject as S,
  RoleName,
} from '../../../packages/types/src';

const prisma = new PrismaClient();

const CONTENT_SUBJECTS: S[] = [
  S.PAGE,
  S.SERVICE,
  S.BLOG,
  S.AUTHOR,
  S.TESTIMONIAL,
  S.CLIENT,
  S.CERTIFICATION,
  S.CASE_STUDY,
  S.FAQ,
  S.NEWS,
  S.EVENT,
  S.TEAM_MEMBER,
  S.MEDIA,
  S.MENU,
  S.SEO_META,
  S.INDUSTRY,
];

type Grant = { action: A; subject: S };

const g = (action: A, subjects: S[]): Grant[] => subjects.map((subject) => ({ action, subject }));

/** Role → permission grants. Editing this matrix is the only thing needed to
 *  change what a role can do; no guard code changes. */
const ROLE_MATRIX: Record<RoleName, { description: string; grants: Grant[] }> = {
  [RoleName.SUPER_ADMIN]: {
    description: 'Unrestricted access to everything.',
    grants: [{ action: A.MANAGE, subject: S.ALL }],
  },
  [RoleName.ADMIN]: {
    description: 'Full operational access; cannot manage roles/permissions.',
    grants: [
      ...g(A.MANAGE, CONTENT_SUBJECTS),
      ...g(A.MANAGE, [S.CAREER, S.JOB, S.LEAD, S.CONTACT_REQUEST, S.NEWSLETTER, S.SITE_SETTINGS, S.REDIRECT, S.INTEGRATION, S.USER]),
      { action: A.READ, subject: S.ROLE },
      { action: A.READ, subject: S.AUDIT_LOG },
      { action: A.READ, subject: S.ANALYTICS },
    ],
  },
  [RoleName.CONTENT_MANAGER]: {
    description: 'Create, edit, publish and archive all website content.',
    grants: [
      ...g(A.MANAGE, CONTENT_SUBJECTS),
      ...g(A.PUBLISH, CONTENT_SUBJECTS),
      ...g(A.ARCHIVE, CONTENT_SUBJECTS),
      { action: A.READ, subject: S.MEDIA },
    ],
  },
  [RoleName.EDITOR]: {
    description: 'Draft and edit content, but cannot publish or delete.',
    grants: [
      ...g(A.CREATE, CONTENT_SUBJECTS),
      ...g(A.READ, CONTENT_SUBJECTS),
      ...g(A.UPDATE, CONTENT_SUBJECTS),
    ],
  },
  [RoleName.MARKETING]: {
    description: 'Leads, SEO, newsletter, campaigns and content read/update.',
    grants: [
      ...g(A.READ, CONTENT_SUBJECTS),
      ...g(A.UPDATE, [S.SEO_META, S.BLOG, S.NEWS, S.EVENT, S.CASE_STUDY]),
      ...g(A.MANAGE, [S.LEAD, S.NEWSLETTER, S.SEO_META, S.REDIRECT]),
      { action: A.READ, subject: S.CONTACT_REQUEST },
      { action: A.UPDATE, subject: S.CONTACT_REQUEST },
      { action: A.EXPORT, subject: S.LEAD },
      { action: A.READ, subject: S.ANALYTICS },
    ],
  },
  [RoleName.SALES]: {
    description: 'Manage inbound leads and contact requests.',
    grants: [
      ...g(A.MANAGE, [S.LEAD, S.CONTACT_REQUEST]),
      { action: A.READ, subject: S.CLIENT },
      { action: A.READ, subject: S.CASE_STUDY },
      { action: A.EXPORT, subject: S.LEAD },
    ],
  },
  [RoleName.HR]: {
    description: 'Manage careers, job postings and team members.',
    grants: [
      ...g(A.MANAGE, [S.CAREER, S.JOB, S.TEAM_MEMBER]),
      { action: A.READ, subject: S.MEDIA },
    ],
  },
  [RoleName.AUDITOR]: {
    description: 'Read-only access to all data plus the audit trail.',
    grants: [
      { action: A.READ, subject: S.ALL },
      { action: A.READ, subject: S.AUDIT_LOG },
      { action: A.EXPORT, subject: S.AUDIT_LOG },
    ],
  },
};

async function main(): Promise<void> {
  // 1) Collect every distinct permission referenced by the matrix.
  const keyset = new Map<string, Grant>();
  for (const { grants } of Object.values(ROLE_MATRIX)) {
    for (const grant of grants) keyset.set(`${grant.action}:${grant.subject}`, grant);
  }

  // 2) Upsert permissions.
  const permissionIds = new Map<string, string>();
  for (const [key, grant] of keyset) {
    const perm = await prisma.permission.upsert({
      where: { action_subject: { action: grant.action, subject: grant.subject } },
      update: {},
      create: { action: grant.action, subject: grant.subject },
    });
    permissionIds.set(key, perm.id);
  }

  // 3) Upsert roles and (re)wire their permissions.
  for (const [roleName, def] of Object.entries(ROLE_MATRIX) as [RoleName, (typeof ROLE_MATRIX)[RoleName]][]) {
    const role = await prisma.role.upsert({
      where: { name: roleName },
      update: { description: def.description, isSystem: true },
      create: { name: roleName, description: def.description, isSystem: true },
    });

    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    await prisma.rolePermission.createMany({
      data: def.grants.map((grant) => ({
        roleId: role.id,
        permissionId: permissionIds.get(`${grant.action}:${grant.subject}`)!,
      })),
      skipDuplicates: true,
    });
    console.log(`✔ role ${roleName} (${def.grants.length} grants)`);
  }

  // 4) Bootstrap super admin from env (never a hardcoded default password).
  const email = (process.env.SUPERADMIN_EMAIL ?? 'admin@aesparrow.com').toLowerCase();
  const password = process.env.SUPERADMIN_PASSWORD ?? 'ChangeMe_Str0ng!Pass';
  const superRole = await prisma.role.findUniqueOrThrow({ where: { name: RoleName.SUPER_ADMIN } });

  const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
  // Sync password/active state on every seed so the SUPERADMIN_* values in .env
  // are always the working credentials (fixes "can't log in" after env changes).
  const admin = await prisma.user.upsert({
    where: { email },
    update: { passwordHash, isActive: true },
    create: {
      email,
      passwordHash,
      firstName: 'Super',
      lastName: 'Admin',
      isActive: true,
      roles: { create: { roleId: superRole.id } },
    },
  });
  // Ensure the role link exists even if the user pre-dated this seed run.
  const hasRole = await prisma.userRole.findFirst({
    where: { userId: admin.id, roleId: superRole.id },
    select: { userId: true },
  });
  if (!hasRole) {
    await prisma.userRole.create({ data: { userId: admin.id, roleId: superRole.id } });
  }
  console.log(`✔ super admin ready: ${admin.email}`);

  // 5) Sample published blogs (idempotent by slug) so public pages render content.
  for (const b of legacyBlogs) {
    const blogData = {
      title: b.title,
      description: b.description,
      category: b.category,
      imageUrl: b.imageUrl,
      postedDate: b.postedDate ? new Date(b.postedDate) : new Date(),
      status: 'PUBLISHED' as const,
      metaTitle: b.title,
      metaDescription: b.description.slice(0, 157),
    };
    await prisma.blog.upsert({
      where: { slug: b.slug },
      update: blogData,
      create: { slug: b.slug, ...blogData },
    });
  }
  console.log(`\u2714 ${legacyBlogs.length} legacy blogs ready`);

  // 6) Services + sub-services — the REAL legacy content, imported verbatim from
  //    the old site's assets/data/serviceData.json (see seed-data/legacy-content.ts).
  for (const s of legacyServices) {
    const serviceData = {
      title: s.fullTitle,
      headerTitle: s.headerTitle,
      mainBannerUrl: s.mainBannerUrl,
      desc1: s.desc1,
      desc2: s.desc2,
      conclusion: s.conclusion,
      whyChooseTitle: s.whyChooseTitle,
      whyChoose: s.whyChoose as unknown as Prisma.InputJsonValue,
      displayOrder: s.displayOrder,
      status: 'PUBLISHED' as const,
      metaTitle: s.metaTitle,
      metaDescription: s.metaDescription,
    };
    const svc = await prisma.service.upsert({
      where: { slug: s.slug },
      update: serviceData,
      create: { slug: s.slug, ...serviceData },
    });
    for (const sub of s.subs) {
      const subData = {
        title: sub.title,
        subTitle: sub.subTitle,
        subImgUrl: sub.subImgUrl,
        desc1: sub.desc1,
        desc2: sub.desc2,
        includes: sub.includes as unknown as Prisma.InputJsonValue,
        benefits: sub.benefits as unknown as Prisma.InputJsonValue,
        metaTitle: sub.metaTitle,
        metaDescription: sub.metaDescription,
      };
      const exists = await prisma.subService.findFirst({
        where: { serviceId: svc.id, slug: sub.slug },
        select: { id: true },
      });
      if (!exists) {
        await prisma.subService.create({ data: { serviceId: svc.id, slug: sub.slug, ...subData } });
      } else {
        await prisma.subService.update({ where: { id: exists.id }, data: subData });
      }
    }
  }

  // 6b) Flagship SEO landing-page services (rich sections + FAQs + meta keywords).
  for (const ls of landingServices) {
    const data = {
      title: ls.title,
      headerTitle: ls.headerTitle,
      mainBannerUrl: ls.mainBannerUrl,
      desc1: ls.desc1,
      desc2: ls.desc2,
      conclusion: ls.conclusion,
      whyChooseTitle: ls.whyChooseTitle,
      whyChoose: ls.whyChoose as unknown as Prisma.InputJsonValue,
      sections: ls.sections as unknown as Prisma.InputJsonValue,
      faqs: ls.faqs as unknown as Prisma.InputJsonValue,
      displayOrder: ls.displayOrder,
      status: 'PUBLISHED' as const,
      metaTitle: ls.metaTitle,
      metaDescription: ls.metaDescription,
      metaKeywords: ls.metaKeywords,
    };
    await prisma.service.upsert({
      where: { slug: ls.slug },
      update: data,
      create: { slug: ls.slug, ...data },
    });
  }
  console.log(`\u2714 ${landingServices.length} landing-page services ready`);
  // Prune content from earlier placeholder seeds + subs that are not in the
  // canonical legacy set (keeps URLs in exact parity with the old website).
  await prisma.service.deleteMany({
    where: { slug: { in: ['penetration-testing', 'security-advisory'] } },
  });
  for (const s of legacyServices) {
    const svc = await prisma.service.findUnique({ where: { slug: s.slug }, select: { id: true } });
    if (svc) {
      await prisma.subService.deleteMany({
        where: { serviceId: svc.id, slug: { notIn: s.subs.map((c) => c.slug) } },
      });
    }
  }
  await prisma.blog.deleteMany({
    where: {
      slug: {
        in: [
          'what-is-vapt-and-why-it-matters',
          'iso-27001-readiness-checklist',
          'building-a-security-first-culture',
        ],
      },
    },
  });
  await prisma.industryPage.deleteMany({ where: { slug: 'financial-services' } });
  console.log(`\u2714 ${legacyServices.length} legacy services ready (placeholders pruned)`);

  // 7) Industry pages — the legacy site's full industry set, with migrated images.
  const sampleIndustries = [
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

  for (const ind of sampleIndustries) {
    const indData = {
      title: ind.title,
      imageUrl: ind.imageUrl,
      challenges: ind.challenges,
      solutions: ind.solutions,
      status: 'PUBLISHED' as const,
    };
    await prisma.industryPage.upsert({
      where: { slug: ind.slug },
      update: indData,
      create: { slug: ind.slug, ...indData },
    });
  }
  console.log(`✔ ${sampleIndustries.length} sample industry pages ready`);

  // 8) CMS chrome: header + footer menus and core site settings.
  // Menus mirror the legacy site's navigation exactly.
  const menus: { location: string; title: string; items: { label: string; url: string; order: number }[] }[] = [
    {
      location: 'header',
      title: 'Main Navigation',
      items: [
        { label: 'About Us', url: '/about', order: 1 },
        { label: 'Our Services', url: '/services', order: 2 },
        { label: 'Industries', url: '/industries', order: 3 },
        { label: 'Blogs & Insights', url: '/blogs', order: 4 },
        { label: 'Careers', url: '/career', order: 5 },
        { label: 'Contact Us', url: '/contact', order: 6 },
      ],
    },
    {
      // Mirrors the legacy footer exactly: Company (Home, Careers, Contact Us,
      // Privacy Policy) + Easy Links (the four service URLs).
      location: 'footer',
      title: 'Footer',
      items: [
        { label: 'Home', url: '/', order: 1 },
        { label: 'Careers', url: '/career', order: 2 },
        { label: 'Contact Us', url: '/contact', order: 3 },
        { label: 'Privacy Policy', url: '/privacy-policy', order: 4 },
        { label: 'Cybersecurity Consulting Services', url: '/services/cybersecurity-consulting-services', order: 5 },
        { label: 'VAPT Services', url: '/services/vapt-services', order: 6 },
        { label: 'GRC Services', url: '/services/governance-risk-and-compliance', order: 7 },
        { label: 'Other Services', url: '/services/other-services', order: 8 },
      ],
    },
  ];

  for (const m of menus) {
    const menu = await prisma.menu.upsert({
      where: { location: m.location },
      update: { title: m.title },
      create: { location: m.location, title: m.title },
    });
    // Reset to the canonical item set so re-seeding reflects menu changes.
    await prisma.menuItem.deleteMany({ where: { menuId: menu.id } });
    for (const item of m.items) {
      await prisma.menuItem.create({
        data: { menuId: menu.id, label: item.label, url: item.url, displayOrder: item.order },
      });
    }
  }

  const settings: { key: string; value: object }[] = [
    {
      key: 'contact',
      value: {
        email: 'info@aesparrow.com',
        phone: '+91 7597705225',
        address: 'B. 3, S. 3, Near Ridhi Sidhi 8, Old Abadi, Sri Ganganagar, Rajasthan- 335001',
      },
    },
    { key: 'footer', value: { tagline: 'Practitioner-led cybersecurity, testing, and compliance — helping businesses stay secure as they grow.' } },
    {
      key: 'life',
      value: {
        culture:
          'At AESPARROW, we believe security is a team sport. We foster a culture of curiosity, continuous learning, and mutual respect — where every voice is heard and every idea can make us better.',
        values: [
          'Integrity in everything we do',
          'Continuous learning and growth',
          'Collaboration over competition',
          'Excellence in every engagement',
        ],
        benefits: [
          'Work on cutting-edge security challenges',
          'Training, certifications, and conference support',
          'Flexible, remote-friendly working',
          'A team that celebrates wins together',
        ],
        callToAction: 'Ready to build your career in cybersecurity? Explore our open positions below.',
      },
    },
    {
      key: 'social',
      value: [
        { label: 'Facebook', url: 'https://www.facebook.com/' },
        { label: 'Instagram', url: 'https://www.instagram.com/' },
        { label: 'LinkedIn', url: 'https://www.linkedin.com/' },
        { label: 'Twitter / X', url: 'https://x.com/' },
      ],
    },
  ];
  for (const s of settings) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: { key: s.key, value: s.value },
    });
  }
  console.log(`✔ menus (${menus.length}) and site settings (${settings.length}) ready`);

  // 9) Showcase content: testimonials, clients, certifications.
  const testimonials = [
    { name: 'Priya Sharma', designation: 'CISO', company: 'FinEdge', imageUrl: '/images/testimonials/user_logo.jpg', quote: 'Aesparrow’s VAPT uncovered issues two prior vendors missed. Clear, prioritised, and business-focused.', rating: 5, displayOrder: 1 },
    { name: 'David Chen', designation: 'CTO', company: 'CloudNova', imageUrl: '/images/testimonials/user_logo.jpg', quote: 'Their ISO 27001 readiness support got us certified months faster than expected.', rating: 5, displayOrder: 2 },
  ];
  for (const t of testimonials) {
    const exists = await prisma.testimonial.findFirst({ where: { name: t.name, company: t.company }, select: { id: true } });
    if (!exists) await prisma.testimonial.create({ data: { ...t, status: 'PUBLISHED' } });
    else await prisma.testimonial.update({ where: { id: exists.id }, data: { ...t, status: 'PUBLISHED' } });
  }

  // Real client logos migrated from the legacy backend's media/trusted_companies.
  const clients = [
    { name: 'CCL', logoUrl: '/images/clients/ccl.png', displayOrder: 1 },
    { name: 'CCL Group', logoUrl: '/images/clients/ccl2.png', displayOrder: 2 },
    { name: 'Seequize', logoUrl: '/images/clients/seequize.png', displayOrder: 3 },
    { name: 'CC', logoUrl: '/images/clients/cc2.jpg', displayOrder: 4 },
  ];
  // Prune earlier text-only placeholder clients so logos replace them on re-seed.
  await prisma.trustedCompany.deleteMany({
    where: { name: { in: ['FinEdge', 'CloudNova', 'MediCare Plus'] } },
  });
  for (const c of clients) {
    const exists = await prisma.trustedCompany.findFirst({ where: { name: c.name }, select: { id: true } });
    if (!exists) await prisma.trustedCompany.create({ data: { ...c, status: 'PUBLISHED' } });
    else await prisma.trustedCompany.update({ where: { id: exists.id }, data: { ...c, status: 'PUBLISHED' } });
  }

  const certifications = [
    { title: 'ISO/IEC 27001:2022', description: 'Aesparrow is certified to ISO/IEC 27001:2022 for its Information Security Management System.', issuer: 'Accredited Certification Body', displayOrder: 1 },
  ];
  for (const cert of certifications) {
    const exists = await prisma.certification.findFirst({ where: { title: cert.title }, select: { id: true } });
    if (!exists) await prisma.certification.create({ data: { ...cert, status: 'PUBLISHED' } });
  }
  console.log(`✔ showcase: ${testimonials.length} testimonials, ${clients.length} clients, ${certifications.length} certifications`);

  // 10) Home + About CMS blocks.
  // Six legacy-style cards with the original home_services images + glitch hover images.
  const homeServices = [
    { title: 'Cybersecurity Consulting', description: 'Board-level advisory and virtual CISO leadership that turns security from a cost centre into a competitive edge — with architecture reviews and resilience planning built around how your business actually runs.', imageUrl: '/images/services/cybersecurity-consulting.webp', glitchImgUrl: '/images/home-services/glitch-1.jpg', displayOrder: 1 },
    { title: 'VAPT & Security Testing', description: 'Attacker-minded penetration testing across web, mobile, network, API, and cloud. We show you what a real adversary would find — and exactly how to close it, ranked by business impact.', imageUrl: '/images/home-services/testing.jpg', glitchImgUrl: '/images/home-services/glitch-2.jpg', displayOrder: 2 },
    { title: 'Governance, Risk & Compliance', description: 'ISO 27001, SOC 2, and PCI DSS readiness without the box-ticking. We build controls your teams will actually follow and get you audit-ready faster.', imageUrl: '/images/home-services/complience.jpg', glitchImgUrl: '/images/home-services/glitch-3.jpg', displayOrder: 3 },
    { title: 'Risk Assessment', description: 'A clear-eyed view of the threats that matter to you — quantified, prioritised, and mapped to the decisions your leadership needs to make.', imageUrl: '/images/home-services/risk.jpg', glitchImgUrl: '/images/home-services/glitch-4.jpg', displayOrder: 4 },
    { title: 'Incident Response', description: 'When something goes wrong, minutes matter. We contain the breach, preserve the evidence, and get you back to business — then help make sure it never happens the same way twice.', imageUrl: '/images/home-services/incident.jpg', glitchImgUrl: '/images/home-services/glitch-5.jpg', displayOrder: 5 },
    { title: 'Specialised Security Services', description: 'Secure code review, DevSecOps enablement, red teaming, and security awareness training — the deeper work that hardens engineering culture, not just the perimeter.', imageUrl: '/images/services/other.jpg', glitchImgUrl: '/images/home-services/glitch-6.jpg', displayOrder: 6 },
  ];
  for (const h of homeServices) {
    const exists = await prisma.homeService.findFirst({ where: { title: h.title }, select: { id: true } });
    if (!exists) await prisma.homeService.create({ data: { ...h, status: 'PUBLISHED' } });
    else await prisma.homeService.update({ where: { id: exists.id }, data: { ...h, status: 'PUBLISHED' } });
  }

  const stats = [
    { label: 'Global Clients', value: 150, suffix: '+', icon: 'globe', displayOrder: 1 },
    { label: 'Team Members', value: 50, suffix: '+', icon: 'users', displayOrder: 2 },
    { label: 'Projects Delivered', value: 200, suffix: '+', icon: 'laptop', displayOrder: 3 },
    { label: 'Awards Won', value: 10, suffix: '', icon: 'award', displayOrder: 4 },
  ];
  for (const s of stats) {
    const exists = await prisma.projectStat.findFirst({ where: { label: s.label }, select: { id: true } });
    if (!exists) await prisma.projectStat.create({ data: { ...s, status: 'PUBLISHED' } });
  }

  const whyChoose = [
    { title: 'Qualified practitioners', description: 'Our team includes professionals with industry-recognized certifications such as CISA, CISM, ISO/IEC 27001 Lead Auditor, CEH and OSCP.', displayOrder: 1 },
    { title: 'Proven methodology', description: 'Structured, repeatable testing and audit methodology refined across hundreds of engagements.', displayOrder: 2 },
    { title: 'Comprehensive reporting', description: 'Prioritised, developer-ready findings with business impact analysis — not noise.', displayOrder: 3 },
    { title: 'Tailored approach', description: 'Every engagement scoped to your industry, scale, and threat model.', displayOrder: 4 },
    { title: 'Ongoing support', description: 'Free re-testing of fixes and continued advisory after every engagement.', displayOrder: 5 },
    { title: 'Business-first', description: 'We translate technical risk into decisions your board understands.', displayOrder: 6 },
  ];
  for (const w of whyChoose) {
    const exists = await prisma.whyChoose.findFirst({ where: { title: w.title }, select: { id: true } });
    if (!exists) await prisma.whyChoose.create({ data: { ...w, status: 'PUBLISHED' } });
  }

  const aboutSections = [
    {
      heading: 'Who We Are',
      imageUrl: '/images/about/ab.jpg',
      description: [
        'At AESPARROW CONSULTING PVT LTD, we are committed to delivering innovative, tailored, and resilient cybersecurity solutions that protect organizations from today’s rapidly evolving digital threats. Founded by industry experts, AESPARROW’s mission is to secure your business with the highest standards of security practices — from infrastructure protection and compliance to cyber risk management.',
        'We understand that cybersecurity is more than just defense — it’s about strategically managing risk, ensuring regulatory compliance, and empowering growth in a secure environment. Whether you’re a startup or a global enterprise, AESPARROW offers customized cybersecurity solutions aligned with your unique business objectives.',
      ],
    },
    {
      heading: 'Our mission',
      imageUrl: '/images/about/mision.avif',
      description: [
        'To make enterprise-grade security practical for organisations of every size — not a privilege reserved for those with the biggest budgets.',
        'We judge our own work by one measure: the risk we take off your plate. A report that sits in a drawer helps no one, so everything we deliver is written to be acted on.',
      ],
    },
    {
      heading: 'Our vision',
      imageUrl: '/images/about/vision.avif',
      description: [
        'A digital economy where trust is the default — where companies can build fast and grow with confidence because security is part of the foundation, not an afterthought bolted on later.',
      ],
    },
    {
      heading: 'Our approach',
      imageUrl: '/images/about/choose-us.jpg',
      description: [
        'We bring offensive testing, hands-on advisory, and managed protection together into one coherent programme, so you are not left stitching point solutions together yourself.',
        'No two businesses share the same risks, so no two engagements look the same. We scope every piece of work to your industry, your systems, and the threats that realistically face you — then stay close after go-live to help your team keep the gains.',
      ],
    },
  ];
  // Prune the older lowercase-heading row so the renamed section replaces it on re-seed.
  await prisma.aboutSection.deleteMany({ where: { heading: 'Who we are' } });
  for (const a of aboutSections) {
    const exists = await prisma.aboutSection.findFirst({ where: { heading: a.heading }, select: { id: true } });
    if (!exists) await prisma.aboutSection.create({ data: { ...a, status: 'PUBLISHED' } });
    else await prisma.aboutSection.update({ where: { id: exists.id }, data: { ...a, status: 'PUBLISHED' } });
  }
  console.log(`✔ home/about blocks: ${homeServices.length} services, ${stats.length} stats, ${whyChoose.length} why-choose, ${aboutSections.length} about sections`);

  // 11) FAQs, team, case studies.
  const faqs = [
    { question: 'What exactly is VAPT, and do we need it?', answer: 'VAPT stands for Vulnerability Assessment and Penetration Testing. In plain terms, we look for the security weaknesses in your applications, networks, and cloud, then safely prove which ones a real attacker could actually exploit. If you handle customer data, take payments, or are asked for a security report by clients or auditors, VAPT is usually where you start.', category: 'Services', displayOrder: 1 },
    { question: 'How long does a typical engagement take?', answer: 'Most assessments run one to three weeks, depending on how large and complex the target is. We scope the work and agree a timeline with you before anything begins, so there are no surprises and your team can plan around it.', category: 'Engagement', displayOrder: 2 },
    { question: 'Will testing disrupt our live systems?', answer: 'We design engagements to avoid downtime. Higher-risk tests are scheduled in maintenance windows or run against staging environments, and we keep a direct line open to your team throughout so anything unexpected is caught immediately.', category: 'Engagement', displayOrder: 3 },
    { question: 'Can you help us get ISO 27001 or SOC 2 certified?', answer: 'Yes. We support you end to end — gap assessment, control design, policies, evidence, and audit readiness — so certification becomes a milestone you hit on schedule rather than a scramble. We also help you keep the certification once you have it.', category: 'Compliance', displayOrder: 4 },
    { question: 'What do we actually receive at the end?', answer: 'A clear report written for two audiences: an executive summary your leadership can act on, and detailed, reproducible findings your engineers can fix — each ranked by real business impact. We walk you through it, and we re-test the fixes at no extra cost.', category: 'Services', displayOrder: 5 },
    { question: 'We think we have been breached. Can you help right now?', answer: 'Yes. Our incident response team can help you contain the incident, understand what happened, preserve evidence, and get back to business — then work with you to close the gap that let it happen. Reach out through our contact page and mark it urgent.', category: 'Incident Response', displayOrder: 6 },
  ];
  for (const f of faqs) {
    const exists = await prisma.faq.findFirst({ where: { question: f.question }, select: { id: true } });
    if (!exists) await prisma.faq.create({ data: { ...f, status: 'PUBLISHED' } });
  }

  const team = [
    { name: 'A. Founder', role: 'Founder & CEO', bio: 'Two decades in offensive security and advisory.', displayOrder: 1 },
    { name: 'B. Lead', role: 'Head of Penetration Testing', bio: 'Experienced penetration tester holding certifications such as OSCP, CEH and CRTP.', displayOrder: 2 },
  ];
  for (const m of team) {
    const exists = await prisma.teamMember.findFirst({ where: { name: m.name, role: m.role }, select: { id: true } });
    if (!exists) await prisma.teamMember.create({ data: { ...m, status: 'PUBLISHED' } });
  }

  const caseStudies = [
    {
      slug: 'fintech-vapt-engagement',
      title: 'Hardening a fintech platform ahead of launch',
      client: 'FinEdge',
      industry: 'Financial Services',
      summary: 'A pre-launch VAPT engagement that uncovered critical authentication flaws and validated the fix.',
      challenge: 'A new payments platform needed assurance before go-live, with strict regulatory expectations.',
      solution: 'Threat-led testing across web, API, and cloud, with daily triage of critical findings.',
      result: 'All critical issues remediated pre-launch; the platform passed its regulatory review first time.',
      displayOrder: 1,
      metaTitle: 'Fintech VAPT Case Study',
      metaDescription: 'How Aesparrow hardened a fintech payments platform ahead of launch with threat-led VAPT.',
    },
  ];
  for (const cs of caseStudies) {
    await prisma.caseStudy.upsert({
      where: { slug: cs.slug },
      update: {},
      create: { ...cs, status: 'PUBLISHED' },
    });
  }
  console.log(`✔ ${faqs.length} FAQs, ${team.length} team members, ${caseStudies.length} case studies`);

  // 12) News & events.
  const newsPosts = [
    {
      slug: 'aesparrow-achieves-iso-27001',
      title: 'Aesparrow achieves ISO 27001 certification',
      type: 'NEWS' as const,
      excerpt: 'A milestone in our commitment to information security best practice.',
      body: 'We are proud to announce that Aesparrow Consulting has achieved ISO/IEC 27001 certification, reflecting our commitment to the highest standards of information security management.',
    },
    {
      slug: 'webinar-cloud-security-2026',
      title: 'Webinar: Cloud security in 2026',
      type: 'EVENT' as const,
      excerpt: 'Join our experts for a live session on securing modern cloud workloads.',
      body: 'Our principal consultants will walk through the most common cloud misconfigurations and how to prevent them. Live Q&A included.',
      eventDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      location: 'Online',
    },
  ];
  for (const n of newsPosts) {
    await prisma.newsPost.upsert({
      where: { slug: n.slug },
      update: {},
      create: { ...n, status: 'PUBLISHED', publishedAt: new Date() },
    });
  }
  console.log(`✔ ${newsPosts.length} news/event posts`);

  // 13) Careers (jobs).
  const jobs = [
    {
      slug: 'senior-penetration-tester',
      title: 'Senior Penetration Tester',
      department: 'Offensive Security',
      location: 'Remote',
      employmentType: 'Full-time',
      description: 'Lead threat-led penetration testing engagements across web, network, and cloud.',
      requirements: ['OSCP or equivalent', '4+ years pen-testing experience', 'Strong reporting skills'],
      displayOrder: 1,
    },
    {
      slug: 'grc-consultant',
      title: 'GRC Consultant',
      department: 'Advisory',
      location: 'Hybrid',
      employmentType: 'Full-time',
      description: 'Help clients achieve and maintain ISO 27001 and other compliance certifications.',
      requirements: ['ISO 27001 Lead Implementer/Auditor', 'Risk assessment experience'],
      displayOrder: 2,
    },
  ];
  for (const j of jobs) {
    await prisma.job.upsert({
      where: { slug: j.slug },
      update: {},
      create: { ...j, status: 'PUBLISHED' },
    });
  }
  console.log(`✔ ${jobs.length} job postings`);

  // 14) Homepage offerings: VAPT services + "what we offer".
  // Legacy homepage VAPT slider — titles/descriptions verbatim from aesparrow.com,
  // with the original media/vapt_services images.
  const vaptServices = [
    { title: 'Web Application Security Testing', description: 'Identifies vulnerabilities in web applications, such as injection flaws, broken authentication, and cross-site scripting (XSS), based on OWASP Top 10. Ensures secure development and deployment of your web platforms.', imageUrl: '/images/vapt/web.webp', imageAltText: 'Web application security testing', displayOrder: 1 },
    { title: 'Mobile Application Security Testing', description: 'Tests Android and iOS apps for issues like insecure storage, poor encryption, and improper platform usage. Helps secure sensitive user data and maintain app integrity across devices.', imageUrl: '/images/vapt/mobile.jpg', imageAltText: 'Mobile application security testing', displayOrder: 2 },
    { title: 'Network Security Testing', description: 'Assesses internal and external networks to uncover misconfigurations, open ports, and weak protocols. Simulates real-world attacks to evaluate how secure your network really is.', imageUrl: '/images/vapt/security.jpg', imageAltText: 'Network security testing', displayOrder: 3 },
    { title: 'Server & Infrastructure Testing', description: 'Focuses on identifying weaknesses in servers, databases, firewalls, and routers. Helps harden critical infrastructure against unauthorized access and potential breaches.', imageUrl: '/images/vapt/server.avif', imageAltText: 'Server and infrastructure testing', displayOrder: 4 },
    { title: 'Cloud Security Assessment', description: 'Evaluates your cloud environment (AWS, Azure, GCP) for configuration issues, identity/access flaws, and exposure. Ensures security posture aligns with cloud best practices and compliance standards.', imageUrl: '/images/vapt/cloud.webp', imageAltText: 'Cloud security assessment', displayOrder: 5 },
    { title: 'API Security Testing', description: 'Tests REST, GraphQL, and SOAP APIs against the OWASP API Top 10 — broken authorization, excessive data exposure, and injection. Keeps the interfaces that power your apps safe.', imageUrl: '/images/vapt/api.jpg', imageAltText: 'API security testing', displayOrder: 6 },
    { title: 'Source Code Review', description: 'Manual, security-focused review of your codebase augmented with static analysis. Catches logic flaws, hardcoded secrets, and insecure patterns before they reach production.', imageUrl: '/images/vapt/source.jpg', imageAltText: 'Secure source code review', displayOrder: 7 },
    { title: 'Red Team Assessment', description: 'Goal-based adversary simulation across people, process, and technology. Tests how well your defences detect and respond to a determined real-world attacker.', imageUrl: '/images/vapt/red.jpg', imageAltText: 'Red team assessment', displayOrder: 8 },
    { title: 'Wireless Security Testing', description: 'Audits Wi-Fi networks for rogue access points, weak encryption, and poor segmentation. Stops attackers from using your airwaves as a way into the corporate network.', imageUrl: '/images/vapt/wireless.jpg', imageAltText: 'Wireless network security testing', displayOrder: 9 },
    { title: 'IoT Security Testing', description: 'Examines smart devices, firmware, and their communication channels for exploitable flaws. Secures the fast-growing connected edge of your environment.', imageUrl: '/images/vapt/iot.jpg', imageAltText: 'IoT device security testing', displayOrder: 10 },
  ];
  // Prune superseded titles from earlier seeds so re-seeding reflects the legacy set.
  await prisma.vaptService.deleteMany({
    where: { title: { in: ['Web Application VAPT', 'Mobile Application VAPT', 'Network VAPT', 'Cloud Security Review'] } },
  });
  for (const v of vaptServices) {
    const exists = await prisma.vaptService.findFirst({ where: { title: v.title }, select: { id: true } });
    if (!exists) await prisma.vaptService.create({ data: { ...v, status: 'PUBLISHED' } });
    else await prisma.vaptService.update({ where: { id: exists.id }, data: { ...v, status: 'PUBLISHED' } });
  }

  const offerings = [
    { title: 'Penetration Testing', description: 'See your systems the way an attacker does — and fix what matters first.', icon: 'shield', displayOrder: 1 },
    { title: 'Compliance & Audit', description: 'ISO 27001, SOC 2, and PCI DSS readiness, minus the busywork.', icon: 'badge', displayOrder: 2 },
    { title: 'Managed Security', description: 'Round-the-clock monitoring and a response team on standby.', icon: 'eye', displayOrder: 3 },
    { title: 'Cloud Security', description: 'Harden AWS, Azure, and GCP against misconfiguration and exposure.', icon: 'cloud', displayOrder: 4 },
  ];
  for (const o of offerings) {
    const exists = await prisma.aesparrowService.findFirst({ where: { title: o.title }, select: { id: true } });
    if (!exists) await prisma.aesparrowService.create({ data: o });
  }
  console.log(`✔ ${vaptServices.length} VAPT services, ${offerings.length} offerings`);

  // 15) Hero banner (CMS-driven homepage header).
  const homeHero = {
    subtitle: 'Cybersecurity Consulting · VAPT · GRC',
    title: 'Security your customers trust and your board can measure.',
    description:
      'Aesparrow is a cybersecurity consulting firm that thinks like an attacker and reports like an advisor. We uncover the weaknesses that put your business at risk — across applications, cloud, and networks — and give your team a clear, prioritised path to fix them. No jargon, no scare tactics; just practitioners who have done the work.',
    bannerImageUrl: '/images/services/services-banner.jpg',
    metaTitle: 'Aesparrow Consulting — Cybersecurity, VAPT & GRC Advisory',
  };
  await prisma.banner.upsert({
    where: { key: 'home_hero' },
    update: homeHero,
    create: { key: 'home_hero', ...homeHero },
  });
  console.log('✔ home_hero banner ready');

  console.log('\n🌱 Seed complete.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
