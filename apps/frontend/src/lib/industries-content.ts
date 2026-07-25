import type { IndustryPage } from './industries';

export interface IndustrySvcLink {
  label: string;
  href: string;
}
export interface IndustryContent {
  slug: string;
  name: string;
  /** lucide icon key resolved in the UI */
  icon: string;
  overview: string;
  risks: string[];
  solutions: string[];
  compliance: string[];
  services: IndustrySvcLink[];
  imageUrl?: string;
}

const S = {
  web: { label: 'Web Application VAPT', href: '/services/web-application-vapt' },
  api: { label: 'API Security Testing', href: '/services/api-security-testing' },
  mobile: { label: 'Mobile Application VAPT', href: '/services/mobile-application-vapt' },
  network: { label: 'Network VAPT', href: '/services/network-vapt' },
  cloud: { label: 'Cloud Security Assessment', href: '/services/cloud-security-assessment' },
  red: { label: 'Red Team Assessment', href: '/services/red-team-assessment' },
  soc2: { label: 'SOC 2 Consulting', href: '/services/soc-2-compliance' },
  iso: { label: 'ISO 27001 Consulting', href: '/services/iso-27001-consulting' },
  hipaa: { label: 'HIPAA Compliance', href: '/services/hipaa-compliance' },
  pci: { label: 'PCI DSS Readiness', href: '/services/pci-dss-readiness' },
  privacy: { label: 'Data Privacy (GDPR/DPDP)', href: '/services/data-privacy-consulting' },
  vciso: { label: 'Virtual CISO', href: '/services/vciso-services' },
  tpra: { label: 'Third-Party Risk', href: '/services/third-party-risk-assessment' },
  ai: { label: 'AI & LLM Security', href: '/services/ai-security-testing' },
};

export const INDUSTRIES: IndustryContent[] = [
  {
    slug: 'banking-financial-services',
    name: 'Banking & Financial Services',
    icon: 'landmark',
    overview:
      'Banks and financial institutions sit at the top of every attacker’s target list. High-value transactions, sensitive customer data and strict regulation make security both a business-critical and a compliance imperative.',
    risks: ['Credential theft & account takeover', 'API and online-banking attacks', 'Ransomware and business disruption', 'Payment fraud and data breaches'],
    solutions: ['Threat-led VAPT across web, mobile and API channels', 'Continuous cloud and network hardening', 'PCI DSS and ISO 27001 readiness with independent internal audit'],
    compliance: ['PCI DSS', 'ISO 27001', 'SOC 2', 'DPDP', 'GDPR'],
    services: [S.web, S.api, S.mobile, S.cloud, S.pci, S.soc2],
    imageUrl: '/images/industries/Banking.jpg',
  },
  {
    slug: 'fintech',
    name: 'FinTech',
    icon: 'coins',
    overview:
      'FinTechs move fast and build on APIs, cloud and third-party integrations — a powerful model that also widens the attack surface. Enterprise partners and regulators expect security to keep pace with growth.',
    risks: ['Broken API authorisation (BOLA)', 'Cloud misconfiguration', 'Supply-chain and integration risk', 'Compliance gaps blocking enterprise deals'],
    solutions: ['API-first penetration testing to the OWASP API Top 10', 'Cloud configuration review against CIS Benchmarks', 'SOC 2 and ISO 27001 readiness to unlock enterprise sales'],
    compliance: ['SOC 2', 'ISO 27001', 'PCI DSS', 'DPDP', 'GDPR'],
    services: [S.api, S.web, S.cloud, S.soc2, S.iso, S.tpra],
  },
  {
    slug: 'healthcare',
    name: 'Healthcare',
    icon: 'heart-pulse',
    overview:
      'Healthcare handles some of the most sensitive data there is, across legacy systems, connected devices and patient-facing apps. Breaches carry both regulatory penalties and real patient-safety consequences.',
    risks: ['Patient data (PHI) exposure', 'Ransomware disrupting care', 'Vulnerable medical and web applications', 'Insecure third-party and device integrations'],
    solutions: ['Application and API security testing for patient-facing systems', 'HIPAA readiness with risk analysis and safeguards', 'Network segmentation and third-party risk assessment'],
    compliance: ['HIPAA', 'ISO 27001', 'ISO 27701', 'GDPR', 'DPDP'],
    services: [S.web, S.api, S.hipaa, S.network, S.tpra, S.privacy],
    imageUrl: '/images/industries/healthcare.jpeg',
  },
  {
    slug: 'insurance',
    name: 'Insurance',
    icon: 'shield-check',
    overview:
      'Insurers process vast amounts of personal and financial data across quoting, claims and partner platforms. Digital transformation has expanded exposure faster than many security programmes have matured.',
    risks: ['Sensitive customer and claims data exposure', 'Fraud and account takeover', 'Legacy application vulnerabilities', 'Third-party and broker platform risk'],
    solutions: ['Web and API VAPT across quoting and claims platforms', 'Data-privacy consulting for policyholder data', 'ISO 27001 and SOC 2 readiness'],
    compliance: ['ISO 27001', 'SOC 2', 'GDPR', 'DPDP'],
    services: [S.web, S.api, S.privacy, S.iso, S.tpra],
  },
  {
    slug: 'government',
    name: 'Government & Public Sector',
    icon: 'building-2',
    overview:
      'Public-sector systems hold citizen data and run critical services, making them high-value targets for both criminal and state-aligned actors. Trust and continuity are paramount.',
    risks: ['Nation-state and espionage threats', 'Citizen data exposure', 'Legacy infrastructure vulnerabilities', 'Service-disrupting attacks'],
    solutions: ['Infrastructure and web VAPT', 'Network segmentation and hardening', 'ISO 27001 and data-privacy readiness with internal audit'],
    compliance: ['ISO 27001', 'DPDP', 'GDPR', 'NIST CSF'],
    services: [S.network, S.web, S.iso, S.privacy, S.red],
    imageUrl: '/images/industries/government.jpg',
  },
  {
    slug: 'manufacturing',
    name: 'Manufacturing & Industrial',
    icon: 'factory',
    overview:
      'Manufacturers increasingly connect operational technology (OT) with IT networks, unlocking efficiency but exposing production to cyber risk. Downtime is expensive and safety-critical.',
    risks: ['OT/IT convergence exposure', 'Ransomware halting production', 'Weak network segmentation', 'Supply-chain and vendor risk'],
    solutions: ['Network VAPT with OT/IT segmentation review', 'Third-party and supply-chain risk assessment', 'ISO 27001 readiness for operational resilience'],
    compliance: ['ISO 27001', 'NIST CSF', 'CIS Controls'],
    services: [S.network, S.tpra, S.iso, S.cloud],
    imageUrl: '/images/industries/manufacturing.jpg',
  },
  {
    slug: 'technology-saas',
    name: 'Technology & SaaS',
    icon: 'cloud',
    overview:
      'For SaaS and technology companies, security is a product feature and a sales enabler. Enterprise buyers demand proof — VAPT reports, SOC 2 and ISO 27001 — before they will sign.',
    risks: ['Application and API vulnerabilities', 'Multi-tenant data isolation flaws', 'Cloud misconfiguration', 'Compliance blocking enterprise sales'],
    solutions: ['Continuous web and API penetration testing', 'Cloud security assessment across AWS/Azure/GCP', 'SOC 2 and ISO 27001 readiness to accelerate deals'],
    compliance: ['SOC 2', 'ISO 27001', 'GDPR', 'DPDP'],
    services: [S.web, S.api, S.cloud, S.soc2, S.iso, S.ai],
    imageUrl: '/images/industries/technology.jpg',
  },
  {
    slug: 'ecommerce',
    name: 'E-commerce & Retail',
    icon: 'shopping-cart',
    overview:
      'E-commerce platforms process payments and personal data at scale, making them prime targets for fraud, card skimming and account takeover — especially during peak sales periods.',
    risks: ['Payment and checkout attacks (skimming)', 'Account takeover and credential stuffing', 'API and third-party plugin vulnerabilities', 'Cardholder data exposure'],
    solutions: ['Web and API VAPT of storefront and checkout', 'PCI DSS readiness and scope reduction', 'Bot and fraud-resistance testing'],
    compliance: ['PCI DSS', 'ISO 27001', 'GDPR', 'DPDP'],
    services: [S.web, S.api, S.pci, S.mobile, S.cloud],
    imageUrl: '/images/industries/ecommerce.avif',
  },
  {
    slug: 'education',
    name: 'Education',
    icon: 'graduation-cap',
    overview:
      'Schools and universities hold large volumes of student and research data across sprawling, often under-resourced IT estates — an attractive and frequently soft target.',
    risks: ['Student and research data exposure', 'Ransomware and phishing', 'Weakly secured web portals', 'Sprawling, unmanaged infrastructure'],
    solutions: ['Web application and infrastructure VAPT', 'Data-privacy consulting for student records', 'Security awareness and ISO 27001 readiness'],
    compliance: ['ISO 27001', 'GDPR', 'DPDP'],
    services: [S.web, S.network, S.privacy, S.iso],
    imageUrl: '/images/industries/education.jpg',
  },
  {
    slug: 'telecommunications',
    name: 'Telecommunications',
    icon: 'radio-tower',
    overview:
      'Telecom operators run critical national infrastructure and hold rich subscriber data, facing both large-scale fraud and sophisticated, persistent adversaries.',
    risks: ['Subscriber data exposure', 'Signalling and network attacks', 'API and OSS/BSS vulnerabilities', 'Nation-state targeting'],
    solutions: ['Network and infrastructure VAPT', 'API and application security testing', 'Red team assessment and ISO 27001 readiness'],
    compliance: ['ISO 27001', 'GDPR', 'DPDP', 'NIST CSF'],
    services: [S.network, S.api, S.red, S.iso],
  },
  {
    slug: 'energy-utilities',
    name: 'Energy & Utilities',
    icon: 'zap',
    overview:
      'Energy and utility providers operate critical infrastructure where a cyber incident can have physical and societal impact. OT/IT convergence and legacy systems raise the stakes.',
    risks: ['Critical infrastructure and OT attacks', 'Ransomware disrupting supply', 'Legacy SCADA/ICS vulnerabilities', 'Supply-chain compromise'],
    solutions: ['Infrastructure VAPT with OT/IT segmentation review', 'Third-party and supply-chain risk assessment', 'Red teaming and ISO 27001 readiness'],
    compliance: ['ISO 27001', 'NIST CSF', 'CIS Controls'],
    services: [S.network, S.red, S.tpra, S.iso],
  },
  {
    slug: 'logistics-supply-chain',
    name: 'Logistics & Supply Chain',
    icon: 'truck',
    overview:
      'Logistics runs on interconnected platforms, tracking APIs and countless partners. A single weak link in the chain can disrupt operations and expose sensitive shipment and customer data.',
    risks: ['Third-party and partner compromise', 'Tracking API vulnerabilities', 'Ransomware disrupting operations', 'Data exposure across integrations'],
    solutions: ['API and web application VAPT', 'Third-party risk assessment programme', 'Cloud security and ISO 27001 readiness'],
    compliance: ['ISO 27001', 'SOC 2', 'GDPR', 'DPDP'],
    services: [S.api, S.web, S.tpra, S.cloud, S.iso],
  },
];

export function getIndustryContent(slug: string): IndustryContent | null {
  return INDUSTRIES.find((i) => i.slug.toLowerCase() === slug.toLowerCase()) ?? null;
}

/** Map rich content to the IndustryPage shape used by the detail-page fallback. */
export function industryToPage(c: IndustryContent): IndustryPage {
  return {
    id: c.slug,
    slug: c.slug,
    title: c.name,
    imageUrl: c.imageUrl ?? null,
    challenges: c.risks,
    solutions: c.solutions,
    status: 'PUBLISHED',
  };
}
