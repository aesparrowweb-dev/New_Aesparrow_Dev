/**
 * Aesparrow chatbot knowledge base.
 * Structured, guardrail-compliant answers that always route the visitor toward
 * a relevant service page or a conversion action. This is pure data — the
 * conversation engine (engine.ts) consumes it, so it can later be replaced or
 * augmented by an LLM/RAG backend without touching the UI.
 *
 * GUARDRAILS baked into every answer:
 *  - Aesparrow is a CONSULTING / VAPT / GRC / advisory firm — NOT a certification
 *    body, NOT CERT-In empanelled, NOT CREST accredited, NOT a PCI QSA.
 *  - Certification/attestation is always issued by an independent accredited body.
 *  - No legal advice, no guaranteed-security claims.
 */

export interface QuickReply {
  label: string;
  intent: string;
}

export interface ServiceEntry {
  intent: string;
  title: string;
  href: string;
  answer: string;
  /** follow-up chips shown after this answer */
  followUps?: string[];
}

/** Service knowledge — keyed by intent id (also used by quick-action chips). */
export const SERVICES: ServiceEntry[] = [
  {
    intent: 'web-vapt',
    title: 'Web Application VAPT',
    href: '/services/web-application-vapt',
    answer:
      'Our Web Application VAPT is manual-first penetration testing aligned to the OWASP Top 10 and ASVS. We find business-logic flaws, broken access control, injection and authentication issues that scanners miss, rank them by business impact with CVSS, and re-test your fixes for free. Want a scope and quote?',
    followUps: ['free-assessment', 'book', 'pricing'],
  },
  {
    intent: 'api-vapt',
    title: 'API Security Testing',
    href: '/services/api-security-testing',
    answer:
      'API Security Testing (API VAPT) covers REST, GraphQL and SOAP against the OWASP API Top 10 — with deep manual testing of broken object-level authorisation (BOLA/IDOR), mass assignment and business logic. We validate everything by hand and re-test your fixes for free.',
    followUps: ['free-assessment', 'book'],
  },
  {
    intent: 'mobile-vapt',
    title: 'Mobile Application VAPT',
    href: '/services/mobile-application-vapt',
    answer:
      'We test Android and iOS apps on real devices against the OWASP Mobile Top 10 — insecure storage, weak crypto, SSL-pinning bypass, and the backend APIs the app calls (using MobSF, Frida and Objection). Findings are verified and re-tested for free.',
    followUps: ['free-assessment', 'book'],
  },
  {
    intent: 'network-vapt',
    title: 'Network VAPT',
    href: '/services/network-vapt',
    answer:
      'Network VAPT covers internal and external infrastructure — misconfigurations, exposed services, weak protocols, missing patches and lateral-movement paths — mapped to NIST and CIS. We simulate real attacks to show how far an attacker could get.',
    followUps: ['free-assessment', 'book'],
  },
  {
    intent: 'red-team',
    title: 'Red Team Assessment',
    href: '/services/red-team-assessment',
    answer:
      'A Red Team Assessment is goal-based adversary simulation mapped to MITRE ATT&CK. Rather than listing vulnerabilities, we test whether your people and tooling can detect and stop a determined attacker — then hand your blue team a roadmap. It suits teams that already run regular penetration tests.',
    followUps: ['book', 'contact'],
  },
  {
    intent: 'cloud',
    title: 'Cloud Security Assessment',
    href: '/services/cloud-security-assessment',
    answer:
      'Our Cloud Security Assessment reviews AWS, Azure or GCP against the CIS Benchmarks and provider best practice — IAM over-permissioning, public storage, network exposure, logging and encryption. Most cloud breaches come from misconfiguration, so this is where we focus.',
    followUps: ['free-assessment', 'book'],
  },
  {
    intent: 'ai-security',
    title: 'AI & LLM Security Testing',
    href: '/services/ai-security-testing',
    answer:
      'We test AI features — chatbots, agents and LLM APIs — against the OWASP Top 10 for LLM Applications and NIST AI RMF: prompt injection, data leakage, unsafe tool use and excessive agency, plus the classic app/API security around the model. We can also support ISO 42001 AI-governance readiness.',
    followUps: ['book', 'contact'],
  },
  {
    intent: 'iso-27001',
    title: 'ISO 27001 Consulting',
    href: '/services/iso-27001-consulting',
    answer:
      'For ISO 27001 we provide end-to-end consulting: gap assessment, risk treatment, ISMS build, documentation and audit readiness. To be clear — Aesparrow is a consulting partner, not a certification body. The certificate itself is issued by an independent accredited certification body after their audit; our job is to get you ready to pass it.',
    followUps: ['iso-internal-audit', 'book', 'contact'],
  },
  {
    intent: 'iso-internal-audit',
    title: 'ISO 27001 Internal Audit',
    href: '/services/iso-27001-internal-audit',
    answer:
      'ISO 27001 requires an independent internal audit (Clause 9.2). We act as your outsourced, objective internal auditor — testing your ISMS and Annex A controls against evidence and surfacing gaps before your external certification auditor does.',
    followUps: ['iso-27001', 'book'],
  },
  {
    intent: 'iso-27701',
    title: 'ISO 27701 (Privacy)',
    href: '/services/data-privacy-consulting',
    answer:
      'ISO 27701 extends ISO 27001 into a Privacy Information Management System. We provide readiness, gap assessment and implementation support; certification is issued by an accredited body. This pairs naturally with our GDPR/DPDP data-privacy consulting.',
    followUps: ['iso-27001', 'dpdpa', 'book'],
  },
  {
    intent: 'soc-2',
    title: 'SOC 2 Consulting',
    href: '/services/soc-2-compliance',
    answer:
      'For SOC 2 we handle readiness, control design, evidence and audit coordination across all five Trust Services Criteria (Type I and Type II), and include the penetration testing auditors expect. The independent CPA firm issues the actual SOC 2 report — we prepare you and manage the process.',
    followUps: ['book', 'contact'],
  },
  {
    intent: 'hipaa',
    title: 'HIPAA Compliance',
    href: '/services/hipaa-compliance',
    answer:
      'For HIPAA we run the required security risk analysis, help implement administrative, physical and technical safeguards, build policies, and prepare breach-readiness — for covered entities and business associates. HIPAA has no official certification; we help you build and evidence a defensible posture.',
    followUps: ['book', 'contact'],
  },
  {
    intent: 'pci-dss',
    title: 'PCI DSS Readiness',
    href: '/services/pci-dss-readiness',
    answer:
      'We provide PCI DSS readiness and gap assessment — scoping your cardholder data environment, reducing scope, closing gaps and preparing evidence. Note: Aesparrow is not a QSA; formal validation for larger entities is performed by an independent PCI-authorised QSA. We prepare you and work alongside your QSA, or help you complete your SAQ.',
    followUps: ['book', 'contact'],
  },
  {
    intent: 'dpdpa',
    title: 'Data Privacy (DPDP & GDPR)',
    href: '/services/data-privacy-consulting',
    answer:
      'We help you comply with the India DPDP Act and GDPR: data mapping, gap assessment, consent and data-principal rights, DPIAs, records of processing and breach procedures. Privacy built into how you work, not a policy on a shelf.',
    followUps: ['iso-27701', 'book'],
  },
  {
    intent: 'vciso',
    title: 'Virtual CISO (vCISO)',
    href: '/services/vciso-services',
    answer:
      'Our vCISO service embeds senior security leadership into your business — strategy and roadmap, policies, risk management, vendor assessments, customer security reviews and board reporting — without the cost of a full-time hire.',
    followUps: ['book', 'contact'],
  },
  {
    intent: 'itgc',
    title: 'ITGC Audit',
    href: '/services/itgc-audit',
    answer:
      'Our ITGC audit assesses your IT General Controls — access management, change management, IT operations and backup — for design and operating effectiveness, aligned to COBIT and CIS, to support your financial, SOC and internal audits.',
    followUps: ['book', 'contact'],
  },
  {
    intent: 'tpra',
    title: 'Third-Party Risk Assessment',
    href: '/services/third-party-risk-assessment',
    answer:
      'We build and run your third-party / vendor risk programme — tiering vendors by criticality and data access, reviewing their controls and evidence, and delivering defensible risk ratings and remediation. One-off or ongoing (TPRM).',
    followUps: ['book', 'contact'],
  },
];

/** FAQ / educational entries matched by keywords. */
export interface FaqEntry {
  keywords: string[];
  answer: string;
  followUps?: string[];
}

export const FAQS: FaqEntry[] = [
  {
    keywords: ['what is vapt', 'vapt mean', 'define vapt', 'vapt?'],
    answer:
      'VAPT stands for Vulnerability Assessment and Penetration Testing. The assessment finds potential weaknesses; the penetration test safely exploits them to prove which are real and what the business impact would be. Aesparrow combines both, with senior testers and free re-tests.',
    followUps: ['web-vapt', 'api-vapt', 'free-assessment'],
  },
  {
    keywords: ['difference between va and pt', 'va vs pt', 'vulnerability assessment vs penetration', 'difference vulnerability'],
    answer:
      'A vulnerability assessment is largely tool-driven and lists potential issues. A penetration test is human-led and proves which issues are actually exploitable and how far an attacker could get. VA gives breadth; PT gives verified depth — we deliver both.',
    followUps: ['web-vapt', 'network-vapt'],
  },
  {
    keywords: ['what is penetration testing', 'pentest', 'pen test', 'penetration test'],
    answer:
      'Penetration testing is an authorised, simulated attack on your systems by security experts, to find and safely exploit weaknesses before a real attacker does. We rank findings by business impact and CVSS and re-test your fixes for free.',
    followUps: ['web-vapt', 'network-vapt', 'free-assessment'],
  },
  {
    keywords: ['pricing', 'price', 'cost', 'how much', 'quote', 'budget'],
    answer:
      'Pricing depends on scope — the number and complexity of applications, APIs, networks or cloud accounts, and the compliance drivers. The fastest way to a number is our free 60-second scope estimator, or a quick call. Shall I take a few details so a consultant can send an indicative quote?',
    followUps: ['free-assessment', 'capture', 'book'],
  },
  {
    keywords: ['certification body', 'do you certify', 'issue certificate', 'certify us', 'cert-in', 'crest', 'qsa accredited'],
    answer:
      'Good question — and an important one. Aesparrow is a cybersecurity consulting, VAPT and GRC firm. We are not a certification body, not CERT-In empanelled, not CREST accredited and not a PCI QSA. We provide the consulting, readiness, internal audit and remediation that get you ready; the certificate or formal attestation is always issued by an independent accredited certification or audit organisation.',
    followUps: ['iso-27001', 'soc-2', 'contact'],
  },
  {
    keywords: ['industries', 'sector', 'fintech', 'healthcare', 'banking', 'saas'],
    answer:
      'We work with SaaS, fintech, banking, healthcare, e-commerce, government and manufacturing teams — tailoring the assessment and compliance approach to your sector and the regulations you face.',
    followUps: ['book', 'contact'],
  },
  {
    keywords: ['how long', 'timeline', 'duration', 'how many days'],
    answer:
      'Most VAPT engagements run one to three weeks depending on scope; compliance readiness runs a few weeks to a few months. We agree a firm timeline before any work begins. Want a scoped estimate?',
    followUps: ['free-assessment', 'book'],
  },
  {
    keywords: ['report', 'sample report', 'deliverable', 'what do we get'],
    answer:
      'You receive an executive summary for leadership, reproducible technical findings for engineers, CVSS risk ratings, specific remediation guidance, a free re-test report, and compliance mapping (ISO 27001, SOC 2, PCI DSS). Reports are shaped for customer reviews and audits.',
    followUps: ['web-vapt', 'book'],
  },
];

/** Chips shown on open (the main quick actions). */
export const QUICK_ACTIONS: QuickReply[] = [
  { label: 'Web App VAPT', intent: 'web-vapt' },
  { label: 'API Security', intent: 'api-vapt' },
  { label: 'Mobile VAPT', intent: 'mobile-vapt' },
  { label: 'Cloud Security', intent: 'cloud' },
  { label: 'Red Team', intent: 'red-team' },
  { label: 'ISO 27001', intent: 'iso-27001' },
  { label: 'SOC 2', intent: 'soc-2' },
  { label: 'HIPAA', intent: 'hipaa' },
  { label: 'PCI DSS', intent: 'pci-dss' },
  { label: 'DPDP / GDPR', intent: 'dpdpa' },
  { label: 'vCISO', intent: 'vciso' },
  { label: 'What is VAPT?', intent: 'faq-what-is-vapt' },
  { label: 'Pricing', intent: 'faq-pricing' },
  { label: 'Free Assessment', intent: 'free-assessment' },
  { label: 'Book Consultation', intent: 'book' },
  { label: 'Contact Expert', intent: 'contact' },
];

export const WELCOME =
  "Hello 👋 Welcome to Aesparrow — I'm your Cybersecurity Assistant. I can help with VAPT, cloud security, red teaming, and compliance like ISO 27001, SOC 2, HIPAA and PCI DSS. What are you looking to secure or certify?";
