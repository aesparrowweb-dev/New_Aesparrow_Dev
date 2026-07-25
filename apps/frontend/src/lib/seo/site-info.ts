/**
 * Single source of truth for the company's NAP (Name, Address, Phone) and
 * identity used across SEO structured data, AEO answers, and llms.txt.
 * Keeping it in one place means Organization / LocalBusiness / footer / contact
 * all agree — which is itself a ranking + trust signal.
 */
export const SITE_INFO = {
  legalName: 'Aesparrow Consulting Pvt. Ltd.',
  name: 'Aesparrow Consulting',
  shortName: 'Aesparrow',
  tagline: 'Practitioner-led cybersecurity, VAPT & compliance',
  description:
    'Aesparrow Consulting is a practitioner-led cybersecurity firm offering penetration testing (VAPT), security advisory, and ISO 27001 / SOC 2 compliance — helping businesses find and fix real risks before attackers do.',
  email: 'info@aesparrow.com',
  phone: '+91-7597705225',
  address: {
    streetAddress: 'B. 3, S. 3, Near Ridhi Sidhi 8, Old Abadi',
    addressLocality: 'Sri Ganganagar',
    addressRegion: 'Rajasthan',
    postalCode: '335001',
    addressCountry: 'IN',
  },
  areaServed: 'Worldwide',
  foundingCountry: 'India',
  knowsAbout: [
    'Penetration Testing',
    'Vulnerability Assessment',
    'VAPT',
    'ISO 27001',
    'SOC 2',
    'Cloud Security',
    'Application Security',
    'Incident Response',
    'Governance Risk and Compliance',
    'Red Teaming',
    'DevSecOps',
  ],
  sameAs: [
    'https://www.linkedin.com/company/aesparrow',
    'https://x.com/aesparrow',
    'https://www.facebook.com/aesparrow',
    'https://www.instagram.com/aesparrow',
  ],
} as const;
