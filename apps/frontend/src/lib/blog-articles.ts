import type { Blog } from './blog';

/**
 * Cornerstone blog articles (Phase 1 of the content programme). Full, original,
 * structured articles rendered by /blogs/[slug] — always available even before
 * the CMS is seeded. Add more entries here to grow each topic cluster.
 */
export const ARTICLES: Blog[] = [
  {
    id: 'a-web-app-vapt',
    slug: 'what-is-web-application-vapt',
    title: 'What Is Web Application VAPT? A Practical Guide for Business Leaders',
    category: 'Web Application Security',
    postedDate: '2026-01-06',
    imageUrl: '/images/vapt/web.webp',
    author: 'Aesparrow Security Team',
    readingTime: '9 min read',
    description:
      'Web Application VAPT combines vulnerability assessment and penetration testing to find and prove the security weaknesses in your web apps before attackers do. Here is what it involves, why it matters, and how to get it right.',
    metaTitle: 'What Is Web Application VAPT? A Practical Guide',
    metaDescription:
      'Web Application VAPT explained: what it is, how it works, OWASP coverage, deliverables and how to choose a provider. A clear guide for business and technical leaders.',
    metaKeywords:
      'web application vapt, what is vapt, web application penetration testing, owasp top 10, application security testing',
    keyTakeaways: [
      'VAPT = Vulnerability Assessment (find weaknesses) + Penetration Testing (prove they are exploitable).',
      'Automated scanners find the obvious; real risk hides in business logic and access control that only manual testing catches.',
      'A good report ranks findings by business impact with CVSS, gives developers reproducible steps, and includes a free re-test.',
      'Web App VAPT is increasingly required for ISO 27001, SOC 2 and enterprise customer security reviews.',
    ],
    sections: [
      {
        heading: 'What VAPT actually means',
        body: [
          'VAPT stands for Vulnerability Assessment and Penetration Testing. The two halves do different jobs. A vulnerability assessment casts a wide net, largely with automated tooling, to catalogue potential weaknesses. A penetration test then goes deep: a human security tester tries to safely exploit those weaknesses to prove which are real and what an attacker could actually achieve.',
          'For web applications, that distinction matters enormously. A scanner will happily flag a missing security header. It will almost never discover that a normal user can change one number in a request and read another customer’s invoices. That second issue — broken access control — is the kind of flaw that ends up in breach headlines, and it takes an experienced human to find it.',
        ],
      },
      {
        heading: 'What a Web Application VAPT looks for',
        body: [
          'A rigorous web assessment is structured around the OWASP Top 10 and the deeper OWASP Application Security Verification Standard (ASVS), then extended with manual testing of your application’s unique logic. In practice, testers probe for injection (SQL, NoSQL, command), cross-site scripting, broken authentication and session handling, server-side request forgery, insecure file uploads, and — most importantly — authorization flaws such as IDOR and privilege escalation.',
          'The highest-value part is business-logic testing. Every application encodes rules: who can approve a payment, how a discount is applied, what order steps must happen in. Attackers abuse these rules in ways no generic tool understands, so a tester works through your real workflows looking for ways to bypass them.',
        ],
      },
      {
        heading: 'How an engagement runs',
        body: [
          'A well-run engagement follows a predictable path: scoping and rules of engagement; reconnaissance to map the full attack surface; automated discovery to clear the obvious quickly; then intensive manual testing and exploitation. Findings are verified, risk-ranked with CVSS, and written up with reproducible steps.',
          'The final — and often overlooked — step is the remediation re-test. After your team applies fixes, the tester re-checks each finding and re-issues the report confirming the risk is closed. That closure evidence is exactly what auditors and enterprise customers want to see.',
        ],
      },
      {
        heading: 'Why it matters to the business',
        body: [
          'Beyond avoiding a breach, Web App VAPT has become a commercial requirement. Enterprise buyers send security questionnaires; ISO 27001 and SOC 2 expect regular testing; and a clean, independent report shortens sales cycles by answering the security question before it becomes a blocker.',
          'Treated well, a penetration test is not a cost — it is proof you can hand to a customer, an auditor or your own board that the risk has been found and fixed.',
        ],
      },
      {
        heading: 'Choosing a provider',
        body: [
          'Look for manual-first testing by senior practitioners rather than a repackaged scanner report. Ask how findings are rated, whether remediation guidance is developer-ready, and whether re-testing is included. Confirm the report maps to the frameworks you care about, and that testing is scheduled to avoid disrupting production.',
          'Be wary of anyone promising “guaranteed security” or claiming credentials they do not hold. Good testing gives you an honest, prioritised picture of risk — not false comfort.',
        ],
      },
    ],
    faqs: [
      { question: 'How long does a web application penetration test take?', answer: 'Most assessments run one to three weeks depending on the size and complexity of the application. A firm timeline is agreed during scoping before any testing begins.' },
      { question: 'Will testing affect our live application?', answer: 'Engagements are designed to avoid disruption. Higher-risk tests are scheduled in agreed windows or run against staging, with constant communication so anything unexpected is caught immediately.' },
      { question: 'Is a vulnerability scan the same as VAPT?', answer: 'No. A scan is automated and lists potential issues. VAPT adds human penetration testing that proves which issues are exploitable and what the business impact is — including the logic flaws scanners miss.' },
    ],
    relatedServices: [
      { label: 'Web Application VAPT', href: '/services/web-application-vapt' },
      { label: 'API Security Testing', href: '/services/api-security-testing' },
    ],
  },
  {
    id: 'a-owasp-top-10',
    slug: 'owasp-top-10-explained',
    title: 'The OWASP Top 10 Explained (With Real-World Examples)',
    category: 'Web Application Security',
    postedDate: '2026-01-08',
    imageUrl: '/images/vapt/source.jpg',
    author: 'Aesparrow Security Team',
    readingTime: '11 min read',
    description:
      'The OWASP Top 10 is the industry’s reference list of the most critical web application security risks. Here is what each category means in plain language, with real examples and how to defend against them.',
    metaTitle: 'OWASP Top 10 Explained With Real-World Examples',
    metaDescription:
      'A clear, practical guide to the OWASP Top 10 web application security risks — what each means, real-world examples, and how to prevent them. For developers and leaders.',
    metaKeywords:
      'owasp top 10, owasp top 10 explained, web application security risks, broken access control, injection, secure coding',
    keyTakeaways: [
      'The OWASP Top 10 is the most widely used baseline for web application security risk.',
      'Broken Access Control is now the #1 risk — it causes some of the largest, simplest breaches.',
      'Most items are preventable with secure design, input handling, least privilege and dependency hygiene.',
      'Use it as a floor, not a ceiling — real assurance comes from testing your application’s specific logic.',
    ],
    sections: [
      {
        heading: 'What the OWASP Top 10 is (and is not)',
        body: [
          'The OWASP Top 10 is a periodically updated, community-driven list of the most critical security risks to web applications, published by the Open Worldwide Application Security Project. It is the common language teams use to talk about web risk, and it appears in countless security questionnaires and compliance frameworks.',
          'It is a starting point, not a certification and not a complete test plan. Covering the Top 10 raises your floor; genuine assurance comes from testing how these risks manifest in your specific application.',
        ],
      },
      {
        heading: 'Broken Access Control',
        body: [
          'The top risk today. It happens when the application fails to properly enforce what a user is allowed to do or see. The classic example is changing an identifier in a URL or API request — /invoice?id=1001 becomes /invoice?id=1002 — and getting back someone else’s data. Prevent it by enforcing authorization on the server for every request, denying by default, and never trusting client-supplied identifiers.',
        ],
      },
      {
        heading: 'Cryptographic Failures & Injection',
        body: [
          'Cryptographic failures cover sensitive data that is not properly protected — secrets in plaintext, weak algorithms, or missing encryption in transit. The defence is to classify your data, encrypt it at rest and in transit with modern algorithms, and manage keys properly.',
          'Injection — SQL, NoSQL, command and more — occurs when untrusted input is interpreted as code. A single un-parameterised query can expose an entire database. Use parameterised queries and safe APIs, validate input, and never build commands by string concatenation.',
        ],
      },
      {
        heading: 'Insecure Design, Misconfiguration & Vulnerable Components',
        body: [
          'Insecure Design is a reminder that some flaws are baked in before a line of code is written — the answer is threat modelling and secure design patterns early. Security Misconfiguration covers default credentials, verbose errors and open cloud storage; harden systematically and review configurations.',
          'Vulnerable and Outdated Components are the risk of the libraries you depend on. Modern applications are mostly third-party code, so maintain an inventory (an SBOM helps), track advisories, and patch promptly.',
        ],
      },
      {
        heading: 'The remaining risks',
        body: [
          'The list also covers Identification and Authentication Failures (weak login, session and MFA handling), Software and Data Integrity Failures (untrusted updates and insecure deserialisation, including supply-chain risks), Security Logging and Monitoring Failures (you cannot respond to what you cannot see), and Server-Side Request Forgery (tricking the server into making requests it should not, often to reach internal services or cloud metadata).',
          'None of these is exotic. Each has caused real, costly breaches — and each is largely preventable with disciplined engineering.',
        ],
      },
    ],
    faqs: [
      { question: 'Does covering the OWASP Top 10 make my app secure?', answer: 'It significantly reduces common risk, but it is a baseline, not a guarantee. Real assurance comes from testing how these risks appear in your specific application, including its business logic.' },
      { question: 'How often is the OWASP Top 10 updated?', answer: 'It is revised periodically as the threat landscape evolves. Use the current edition, and treat the categories as a floor to build on rather than a fixed checklist.' },
      { question: 'What is the number one OWASP risk right now?', answer: 'Broken Access Control. It is both extremely common and high-impact, and it requires careful server-side authorization checks on every request to prevent.' },
    ],
    relatedServices: [
      { label: 'Web Application VAPT', href: '/services/web-application-vapt' },
      { label: 'Secure Code Review', href: '/services/web-application-vapt' },
    ],
  },
  {
    id: 'a-va-vs-pt',
    slug: 'vulnerability-assessment-vs-penetration-testing',
    title: 'Vulnerability Assessment vs Penetration Testing: What’s the Difference?',
    category: 'Web Application Security',
    postedDate: '2026-01-10',
    imageUrl: '/images/vapt/security.jpg',
    author: 'Aesparrow Security Team',
    readingTime: '8 min read',
    description:
      'Vulnerability assessment and penetration testing are often bundled together as “VAPT”, but they answer different questions. Here is how they differ, when to use each, and why most organisations need both.',
    metaTitle: 'Vulnerability Assessment vs Penetration Testing',
    metaDescription:
      'VA vs PT explained: the real difference between vulnerability assessment and penetration testing, when to use each, and why mature security programmes need both.',
    metaKeywords:
      'vulnerability assessment vs penetration testing, va vs pt, difference between va and pt, vapt, penetration testing',
    keyTakeaways: [
      'A vulnerability assessment finds and lists potential weaknesses, mostly through automated tooling — breadth.',
      'A penetration test has a human safely exploit those weaknesses to prove real-world impact — depth.',
      'VA answers “what might be wrong?”; PT answers “what could an attacker actually do?”',
      'Most compliance frameworks and enterprise buyers expect regular penetration testing, not just scanning.',
    ],
    sections: [
      {
        heading: 'Two different questions',
        body: [
          'The simplest way to understand the difference is to look at the question each one answers. A vulnerability assessment answers “what potential weaknesses exist across my systems?” It runs broadly and quickly, largely with automated scanners, and produces a catalogue of issues to triage.',
          'A penetration test answers a harder, more valuable question: “if an attacker targeted us, what could they actually achieve?” A skilled tester takes the weaknesses that matter and safely exploits them — chaining several small issues into real impact, the way a genuine adversary would.',
        ],
      },
      {
        heading: 'Breadth versus depth',
        body: [
          'A vulnerability assessment is about breadth. It is efficient, repeatable and ideal for maintaining hygiene across a large estate — catching missing patches, weak configurations and known vulnerable components at scale. Its weakness is false positives and the inability to understand context or business logic.',
          'A penetration test is about depth. It is slower and more expensive per target, but it verifies which findings are real, discovers the logic and access-control flaws scanners miss, and demonstrates business impact. Its output is prioritised and defensible rather than a raw list.',
        ],
      },
      {
        heading: 'When to use each',
        body: [
          'Run vulnerability assessments frequently — continuously or monthly — as part of routine security hygiene. They keep your known attack surface under control between deeper engagements.',
          'Run penetration tests periodically — typically annually and after significant changes — and whenever you need assurance for a customer, an audit, or a product launch. Many frameworks such as PCI DSS explicitly expect regular penetration testing.',
        ],
      },
      {
        heading: 'Why “VAPT” combines them',
        body: [
          'In practice, the strongest engagements combine both: automated assessment for coverage, then intensive manual testing for depth. That is what the term VAPT captures. At Aesparrow, every engagement verifies findings by hand, rates them by business impact and CVSS, and includes a free re-test once you have applied fixes.',
        ],
      },
    ],
    faqs: [
      { question: 'Is a vulnerability scan enough for compliance?', answer: 'Usually not on its own. Frameworks and enterprise customers generally expect regular penetration testing that proves exploitability, not just an automated scan. Many require both.' },
      { question: 'Which should we do first?', answer: 'If you have never assessed a system, a vulnerability assessment gives quick, broad visibility. But for assurance and compliance, a penetration test is what demonstrates real risk. A combined VAPT gives you both in one engagement.' },
      { question: 'How often should we penetration test?', answer: 'At least annually, and after major changes to the application or infrastructure. High-risk or fast-changing systems may warrant more frequent testing.' },
    ],
    relatedServices: [
      { label: 'Web Application VAPT', href: '/services/web-application-vapt' },
      { label: 'Network VAPT', href: '/services/network-vapt' },
    ],
  },
  {
    id: 'a-api-vapt',
    slug: 'what-is-api-security-testing',
    title: 'What Is API Security Testing? (And Why It’s Now Critical)',
    category: 'API Security',
    postedDate: '2026-01-12',
    imageUrl: '/images/vapt/api.jpg',
    author: 'Aesparrow Security Team',
    readingTime: '9 min read',
    description:
      'APIs power modern applications and integrations — and they are now the most attacked part of most platforms. API security testing finds the authorisation and logic flaws that scanners consistently miss. Here is what it involves.',
    metaTitle: 'What Is API Security Testing (API VAPT)?',
    metaDescription:
      'API security testing explained: the OWASP API Top 10, BOLA, authentication, GraphQL and REST — what it covers and why API VAPT is now business-critical.',
    metaKeywords:
      'api security testing, api vapt, owasp api top 10, bola, api penetration testing, graphql security',
    keyTakeaways: [
      'APIs expose business logic and data directly, which makes authorisation flaws especially damaging.',
      'Broken Object Level Authorisation (BOLA/IDOR) is the number one API risk and requires manual testing to find.',
      'Automated tools miss most serious API issues — depth comes from human testing against real accounts and roles.',
      'API testing should cover REST, GraphQL and SOAP, plus the authentication and rate-limiting around them.',
    ],
    sections: [
      {
        heading: 'Why APIs are a prime target',
        body: [
          'Modern software is API-first. Your web and mobile apps, partner integrations and internal services all talk over APIs, and those APIs expose data and functionality directly. That directness is the problem: where a web page might hide a button, an API endpoint simply accepts the request — so a single missing authorisation check can leak every customer’s record.',
          'Attackers have noticed. APIs are now among the most targeted parts of any platform, and the flaws that hurt most are rarely the ones scanners catch.',
        ],
      },
      {
        heading: 'The OWASP API Security Top 10',
        body: [
          'API testing is structured around the OWASP API Security Top 10, which reflects how APIs actually fail. Top of the list is Broken Object Level Authorisation (BOLA, also called IDOR) — where changing an identifier lets one user access another’s data. Close behind are broken authentication, broken function-level authorisation (admin actions exposed to normal users), mass assignment, and excessive data exposure.',
          'These are authorisation and logic problems, not simple bugs. Finding them reliably means testing with real accounts across different roles and tenants, which is exactly what automated tools cannot do.',
        ],
      },
      {
        heading: 'What a good API assessment covers',
        body: [
          'A thorough API VAPT ingests your OpenAPI/Swagger definition (or discovers endpoints), analyses authentication and token handling (JWT, OAuth 2.0), and systematically tests authorisation across every object and function. It probes for injection, SSRF, rate-limiting gaps and business-logic abuse, and — for GraphQL — introspection, batching and deep-query issues.',
          'Every finding is verified by chaining it into real impact, rated by business risk, and delivered with developer-ready remediation and a free re-test.',
        ],
      },
      {
        heading: 'Getting the most from testing',
        body: [
          'Provide test accounts across roles and tenants so testers can properly probe authorisation boundaries. Share API documentation to maximise coverage. And treat API testing as ongoing rather than one-off, since APIs change constantly with each release.',
        ],
      },
    ],
    faqs: [
      { question: 'What is BOLA and why does it matter so much?', answer: 'Broken Object Level Authorisation is when an API lets a user access another user’s data by changing an identifier. It is the most common and highest-impact API vulnerability, and reliably finding it requires manual testing with multiple accounts.' },
      { question: 'Do you test GraphQL and SOAP as well as REST?', answer: 'Yes. Each is tested with an approach tailored to it — for example introspection, batching and deep-query abuse for GraphQL, and operation and schema review for SOAP.' },
      { question: 'Do you need our API documentation?', answer: 'It helps us go deeper faster, but it is not mandatory — we can discover and enumerate endpoints ourselves if documentation is not available.' },
    ],
    relatedServices: [
      { label: 'API Security Testing', href: '/services/api-security-testing' },
      { label: 'Web Application VAPT', href: '/services/web-application-vapt' },
    ],
  },
  {
    id: 'a-iso-27001',
    slug: 'what-is-iso-27001',
    title: 'What Is ISO 27001? A Plain-English Guide to the ISMS Standard',
    category: 'Compliance',
    postedDate: '2026-01-15',
    imageUrl: '/images/services/grc.webp',
    author: 'Aesparrow Security Team',
    readingTime: '10 min read',
    description:
      'ISO 27001 is the international standard for managing information security. Here is what it actually requires, how certification works, and how to approach it without drowning your team in paperwork.',
    metaTitle: 'What Is ISO 27001? A Plain-English Guide',
    metaDescription:
      'ISO 27001 explained: what the ISMS standard requires, how certification works, the role of Annex A controls, and how to get audit-ready efficiently.',
    metaKeywords:
      'what is iso 27001, iso 27001 explained, isms, iso 27001 certification, annex a controls, iso 27001 requirements',
    keyTakeaways: [
      'ISO 27001 is a management-system standard — it is about running security as an ongoing process, not a one-time checklist.',
      'The core is a risk-based ISMS; Annex A is a menu of controls you apply based on your risks.',
      'Certification is issued by an independent accredited certification body — a consultant prepares you but cannot certify you.',
      'Done well, it becomes a genuine operating system for security, not shelfware.',
    ],
    sections: [
      {
        heading: 'What ISO 27001 really is',
        body: [
          'ISO/IEC 27001 is the international standard for an Information Security Management System, or ISMS. The key word is “management system”. ISO 27001 is not a technical checklist you tick once; it is a framework for running information security as a continuous, risk-based process — planning, doing, checking and improving over time.',
          'That is why it carries weight with customers and regulators. A certificate signals that security is governed and maintained, not bolted on for an audit and forgotten.',
        ],
      },
      {
        heading: 'The two halves: clauses and Annex A',
        body: [
          'The standard has two parts. Clauses 4 to 10 define the management system itself: understanding your context, leadership commitment, risk assessment and treatment, resourcing, operation, performance evaluation (including internal audit) and continual improvement. These are mandatory.',
          'Annex A is a catalogue of security controls — covering areas like access control, cryptography, supplier relationships and incident management. You do not implement all of them blindly; you select the controls that address your assessed risks and document your choices in a Statement of Applicability.',
        ],
      },
      {
        heading: 'How certification works',
        body: [
          'This is where roles matter. A consulting firm helps you build and operate the ISMS and get audit-ready — gap assessment, risk treatment, documentation, internal audit and remediation. But the certificate itself is issued by an independent, accredited certification body after a two-stage external audit. That independence is exactly what makes the certification credible.',
          'To be clear: Aesparrow is a consulting and readiness partner, not a certification body. We get you ready to pass; the accredited body performs the certification.',
        ],
      },
      {
        heading: 'How to approach it without pain',
        body: [
          'The organisations that struggle treat ISO 27001 as a documentation exercise. The ones that succeed treat it as a chance to genuinely improve how they manage risk. Start with an honest gap assessment, scope tightly, build controls your teams will actually follow, and run a real internal audit before the external one so there are no surprises.',
          'Timelines vary, but most teams reach audit-readiness in three to six months depending on their starting point.',
        ],
      },
    ],
    faqs: [
      { question: 'Can Aesparrow certify us for ISO 27001?', answer: 'No. Certification is issued only by an independent accredited certification body after their audit. We provide the consulting, ISMS build, internal audit and readiness that get you there — which keeps the certification independent and credible.' },
      { question: 'How long does ISO 27001 take?', answer: 'Typically three to six months to become audit-ready depending on your starting point and scope, followed by the certification body’s Stage 1 and Stage 2 audits.' },
      { question: 'Do we need a penetration test for ISO 27001?', answer: 'Regular technical testing is expected as evidence that your controls work, and it supports several Annex A controls. We can provide it alongside the consulting.' },
    ],
    relatedServices: [
      { label: 'ISO 27001 Consulting', href: '/services/iso-27001-consulting' },
      { label: 'ISO 27001 Internal Audit', href: '/services/iso-27001-internal-audit' },
    ],
  },
  {
    id: 'a-soc-2',
    slug: 'soc-2-explained-type-1-vs-type-2',
    title: 'SOC 2 Explained: Type I vs Type II, and What Auditors Expect',
    category: 'Compliance',
    postedDate: '2026-01-17',
    imageUrl: '/images/home-services/complience.jpg',
    author: 'Aesparrow Security Team',
    readingTime: '9 min read',
    description:
      'SOC 2 has become the price of doing business with enterprise customers. Here is what it is, the difference between Type I and Type II, the Trust Services Criteria, and how to get through it smoothly.',
    metaTitle: 'SOC 2 Explained: Type I vs Type II',
    metaDescription:
      'SOC 2 explained: Type I vs Type II, the five Trust Services Criteria, what auditors expect, and how to become audit-ready efficiently. A practical guide.',
    metaKeywords:
      'soc 2 explained, soc 2 type i vs type ii, trust services criteria, soc 2 readiness, soc 2 audit',
    keyTakeaways: [
      'SOC 2 is an attestation by an independent CPA that your controls meet the AICPA Trust Services Criteria.',
      'Type I checks control design at a point in time; Type II checks that controls operated effectively over a period.',
      'Enterprise buyers usually want Type II — it is stronger evidence.',
      'A consultant prepares you and manages the process; the CPA firm issues the actual report.',
    ],
    sections: [
      {
        heading: 'What SOC 2 is',
        body: [
          'SOC 2 is a reporting framework from the AICPA that lets a service organisation demonstrate it manages customer data securely. An independent CPA firm examines your controls against the Trust Services Criteria and issues a report your customers can rely on during their vendor reviews.',
          'For SaaS and technology companies, it has effectively become the entry ticket to enterprise deals — the report answers the security question before it stalls a sale.',
        ],
      },
      {
        heading: 'Type I vs Type II',
        body: [
          'A SOC 2 Type I report assesses whether your controls are suitably designed at a single point in time. It is faster to achieve and useful as a first milestone.',
          'A SOC 2 Type II report goes further: it assesses whether those controls actually operated effectively over a period, usually three to twelve months. Because it proves controls work over time, it is the report most enterprise customers expect.',
        ],
      },
      {
        heading: 'The five Trust Services Criteria',
        body: [
          'SOC 2 is built on five criteria: Security (mandatory), Availability, Processing Integrity, Confidentiality and Privacy. Most organisations scope Security plus the criteria relevant to their promises to customers. Part of getting ready is choosing the right criteria — over-scoping wastes effort, under-scoping undermines the report.',
        ],
      },
      {
        heading: 'Getting audit-ready',
        body: [
          'Readiness means a gap assessment, designing and implementing controls your team can operate, producing policies and evidence, and running the penetration testing auditors expect. A consultant coordinates the whole thing and manages the independent CPA audit.',
          'To be clear on roles: the CPA firm issues the SOC 2 report. Aesparrow prepares you, builds the controls, and runs the process — we are a readiness partner, not the attesting auditor.',
        ],
      },
    ],
    faqs: [
      { question: 'What is the difference between SOC 2 Type I and Type II?', answer: 'Type I assesses whether controls are suitably designed at a point in time; Type II assesses whether they operated effectively over a period (usually three to twelve months). Enterprise customers typically want Type II.' },
      { question: 'How long does SOC 2 take?', answer: 'Readiness usually takes a few weeks to a few months depending on your starting point, followed by the observation window for Type II. We give you a realistic timeline up front.' },
      { question: 'Who issues the SOC 2 report?', answer: 'An independent licensed CPA firm. Aesparrow prepares you and coordinates the audit, but the attestation is issued by the CPA.' },
    ],
    relatedServices: [
      { label: 'SOC 2 Consulting', href: '/services/soc-2-compliance' },
      { label: 'ISO 27001 Consulting', href: '/services/iso-27001-consulting' },
    ],
  },
  {
    id: 'a-cloud-misconfig',
    slug: 'common-cloud-misconfigurations',
    title: 'The Most Common Cloud Misconfigurations (and How to Prevent Them)',
    category: 'Cloud Security',
    postedDate: '2026-01-20',
    imageUrl: '/images/vapt/cloud.webp',
    author: 'Aesparrow Security Team',
    readingTime: '9 min read',
    description:
      'Cloud breaches rarely come from clever exploits — they come from misconfiguration. Here are the most common cloud security mistakes across AWS, Azure and GCP, and practical ways to prevent them.',
    metaTitle: 'Common Cloud Misconfigurations & How to Fix Them',
    metaDescription:
      'The most common cloud misconfigurations across AWS, Azure and GCP — over-permissive IAM, public storage, exposed services — and how to prevent them.',
    metaKeywords:
      'cloud misconfigurations, aws security, azure security, gcp security, iam best practices, cloud security assessment',
    keyTakeaways: [
      'Most cloud breaches are caused by misconfiguration, not sophisticated attacks.',
      'Over-permissive IAM is the single biggest cloud risk — enforce least privilege.',
      'Public storage buckets and exposed management ports remain common and costly mistakes.',
      'Logging and monitoring are essential — you cannot respond to what you cannot see.',
    ],
    sections: [
      {
        heading: 'Why misconfiguration is the real cloud risk',
        body: [
          'The cloud does not fail the way old data centres did. Providers secure the underlying infrastructure; you are responsible for how you configure what runs on top. That shared-responsibility model is where most incidents happen — a single over-permissive role or a forgotten public bucket can undo everything else.',
          'The good news is that these mistakes are preventable with discipline and the right baselines, such as the CIS Benchmarks.',
        ],
      },
      {
        heading: 'Over-permissive identity and access',
        body: [
          'The most damaging and common issue is IAM that grants far more than needed — wildcard permissions, long-lived access keys, and roles that can escalate to admin. Attackers who gain any foothold use these to move laterally and take over an account.',
          'Prevent it by enforcing least privilege, using short-lived credentials and roles instead of static keys, requiring MFA, and regularly reviewing who and what can do what.',
        ],
      },
      {
        heading: 'Public storage and exposed services',
        body: [
          'Publicly readable object storage (S3 buckets, Azure blobs, GCS buckets) has caused some of the largest data exposures on record — usually by accident. Equally common is exposing management interfaces, databases or ports directly to the internet.',
          'Default to private, use tooling to detect public exposure, and put administrative access behind private networking or a bastion rather than the open internet.',
        ],
      },
      {
        heading: 'Missing logging, monitoring and encryption',
        body: [
          'Many organisations only discover a breach long after it happened because logging was never enabled. Turn on and centralise audit logs (CloudTrail, Activity Logs), alert on suspicious activity, and ensure data is encrypted at rest and in transit with managed keys.',
          'A periodic cloud security assessment against the CIS Benchmarks is the most reliable way to catch these issues before an attacker does.',
        ],
      },
    ],
    faqs: [
      { question: 'Is the cloud less secure than on-premise?', answer: 'Not inherently — major cloud providers offer strong security. The risk lies in how you configure your environment. Under the shared-responsibility model, most breaches come from customer misconfiguration, not the provider.' },
      { question: 'What is the single most important cloud control?', answer: 'Least-privilege identity and access management. Over-permissive IAM is the most common and highest-impact cloud risk, so getting access right prevents most serious incidents.' },
      { question: 'How often should we assess our cloud environment?', answer: 'At least annually and after significant changes. Cloud environments change constantly, so continuous configuration monitoring plus periodic in-depth assessments works best.' },
    ],
    relatedServices: [
      { label: 'Cloud Security Assessment', href: '/services/cloud-security-assessment' },
      { label: 'Network VAPT', href: '/services/network-vapt' },
    ],
  },
];

export function getArticle(slug: string): Blog | null {
  return ARTICLES.find((a) => a.slug.toLowerCase() === slug.toLowerCase()) ?? null;
}
