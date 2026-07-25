import type { Service, ServiceSection, ServiceFaq } from './services';

/**
 * Flagship SEO landing-page services rendered by /services/[slug].
 * Auto-derived from apps/backend/prisma/seed-data/landing-pages.ts so the pages
 * ALWAYS render even before the DB is seeded. Live CMS data takes precedence.
 */
interface Raw {
  slug: string; title: string; headerTitle: string; mainBannerUrl: string;
  desc1: string; desc2: string; conclusion: string;
  whyChooseTitle: string; whyChoose: { title: string; description: string }[];
  sections: ServiceSection[]; faqs: ServiceFaq[];
  metaTitle: string; metaDescription: string; metaKeywords: string; displayOrder: number;
}

const RAW: Raw[] = [
  {
    slug: 'web-application-vapt',
    title: 'Web Application VAPT',
    headerTitle: 'Web Application VAPT',
    mainBannerUrl: '/images/vapt/web.webp',
    desc1:
      'Your web application is the front door to your business — and the first thing an attacker probes. Aesparrow’s Web Application VAPT (Vulnerability Assessment and Penetration Testing) combines deep manual testing with trusted tooling to find the flaws that automated scanners miss: broken access control, business-logic abuse, injection, and authentication weaknesses. You get a clear, prioritised picture of what a real attacker could do, and exactly how to fix it before it costs you.',
    desc2:
      'We test the way an adversary actually works — chaining small weaknesses into real impact — not by handing you a raw scanner dump. Every finding is verified by a human, rated by genuine business risk, and written up so your developers can reproduce and remediate it quickly. When you’ve fixed the issues, we re-test them at no extra cost so you can prove the risk is closed to customers, auditors, and your board.',
    conclusion:
      'Whether you’re shipping a new product, responding to a customer security questionnaire, or preparing for SOC 2 or ISO 27001, a rigorous web application penetration test gives you evidence you can stand behind. Talk to our team about scoping an assessment around your stack and timelines.',
    whyChooseTitle: 'Why choose Aesparrow for Web App VAPT',
    whyChoose: [
      { title: 'Manual-first testing', description: 'Certified testers, not just scanners — we find logic and access-control flaws tools can’t.' },
      { title: 'Business-risk ratings', description: 'Findings ranked by real impact and CVSS, so you fix what matters first.' },
      { title: 'Developer-ready reports', description: 'Reproducible steps, evidence, and remediation your engineers can act on.' },
      { title: 'Free remediation re-test', description: 'We verify your fixes and update the report — proof the risk is closed.' },
    ],
    sections: [
      {
        title: 'Overview',
        kind: 'prose',
        description:
          'Web Application VAPT is a controlled, authorised simulation of the attacks a real adversary would launch against your application and its APIs. We map the attack surface, hunt for vulnerabilities across authentication, authorisation, input handling and business logic, safely prove which are exploitable, and quantify the impact. The result is an evidence-based view of your true security posture — not a checklist.',
      },
      {
        title: 'What we test for',
        description: 'Aligned to the OWASP Top 10 and OWASP ASVS, plus the deeper checks that separate a real pentest from a scan.',
        kind: 'list',
        items: [
          { title: 'Injection', description: 'SQL, NoSQL, command and template injection' },
          { title: 'Cross-Site Scripting (XSS)', description: 'reflected, stored and DOM-based' },
          { title: 'Broken access control / IDOR', description: 'horizontal and vertical privilege escalation' },
          { title: 'Authentication & session management', description: 'weak flows, token handling, MFA bypass' },
          { title: 'Server-Side Request Forgery (SSRF)', description: 'and cloud metadata exposure' },
          { title: 'CSRF & input validation', description: 'state-changing request abuse' },
          { title: 'Insecure file upload', description: 'and unrestricted content handling' },
          { title: 'Business logic abuse', description: 'workflow, pricing and rate-limit bypass' },
          { title: 'Security headers & misconfiguration', description: 'CSP, HSTS, cookie flags' },
          { title: 'API integration flaws', description: 'the endpoints behind your UI' },
        ],
      },
      {
        title: 'Our testing methodology',
        description: 'A blend of manual expertise and automation across a structured, repeatable process.',
        kind: 'grid',
        items: [
          { title: 'Scoping & recon', description: 'We agree targets, rules of engagement and timelines, then map the full attack surface.' },
          { title: 'Automated discovery', description: 'Tuned scanning to surface the obvious quickly and free time for manual depth.' },
          { title: 'Manual exploitation', description: 'Certified testers verify and safely exploit findings to prove real-world impact.' },
          { title: 'Business logic testing', description: 'We probe workflows, authorisation and abuse cases unique to your application.' },
          { title: 'Reporting & triage', description: 'Prioritised findings with evidence, CVSS and clear remediation guidance.' },
          { title: 'Remediation re-test', description: 'We re-test your fixes and issue an updated report at no extra cost.' },
        ],
      },
      {
        title: 'Framework mapping',
        description: 'Every assessment maps cleanly to the standards your auditors and customers expect.',
        kind: 'list',
        items: [
          { title: 'OWASP Top 10', description: 'the industry baseline for web risk' },
          { title: 'OWASP ASVS', description: 'verification standard for depth and rigour' },
          { title: 'NIST SP 800-115', description: 'technical testing methodology' },
          { title: 'CIS Benchmarks', description: 'secure configuration baselines' },
          { title: 'MITRE ATT&CK', description: 'techniques mapped for red-team-style engagements' },
        ],
      },
      {
        title: 'Deliverables',
        kind: 'grid',
        items: [
          { title: 'Executive summary', description: 'Risk posture and priorities in language leadership can act on.' },
          { title: 'Technical findings', description: 'Reproducible steps, evidence, affected endpoints and root cause.' },
          { title: 'Risk ratings & CVSS', description: 'Consistent severity scoring tied to business impact.' },
          { title: 'Remediation guidance', description: 'Specific, actionable fixes for developers — not generic advice.' },
          { title: 'Re-test report', description: 'Verification that remediated issues are genuinely closed.' },
          { title: 'Compliance mapping', description: 'Evidence aligned to SOC 2, ISO 27001, PCI DSS and more.' },
        ],
      },
    ],
    faqs: [
      { question: 'What is the difference between a vulnerability assessment and a penetration test?', answer: 'A vulnerability assessment finds and lists potential weaknesses, largely with tooling. A penetration test goes further: a human safely exploits those weaknesses to prove which are real and what the business impact would be. Our Web Application VAPT combines both, so you get breadth and verified depth.' },
      { question: 'Will testing affect our live application or users?', answer: 'We design engagements to avoid disruption. Higher-risk tests are scheduled in agreed windows or run against a staging environment, and we keep a direct line to your team throughout so anything unexpected is caught immediately.' },
      { question: 'How long does a web application penetration test take?', answer: 'Most assessments run one to three weeks depending on the size and complexity of the application. We scope and agree a timeline with you before any testing begins.' },
      { question: 'Do you re-test after we fix the issues?', answer: 'Yes. Remediation re-testing is included — once you have applied fixes, we verify them and issue an updated report confirming the risks are closed.' },
      { question: 'Can you help us meet SOC 2, ISO 27001 or PCI DSS requirements?', answer: 'Absolutely. Our reports map findings to these frameworks, and our GRC team can support the wider certification effort end to end.' },
    ],
    metaTitle: 'Web Application VAPT Services | Aesparrow',
    metaDescription: 'Manual-first web application penetration testing (VAPT) aligned to OWASP Top 10 & ASVS. Verified findings, CVSS ratings, free re-test. Book a free consultation.',
    metaKeywords: 'web application vapt, web application penetration testing, owasp top 10 testing, web app security testing, application security assessment',
    displayOrder: 10,
  },
  {
    slug: 'api-security-testing',
    title: 'API Security Testing (API VAPT)',
    headerTitle: 'API Security Testing',
    mainBannerUrl: '/images/vapt/api.jpg',
    desc1:
      'APIs power your apps, partners and integrations — and they’re now the most attacked part of most modern platforms. Because APIs expose business logic directly, a single broken authorisation check can leak every customer’s data. Aesparrow’s API Security Testing (API VAPT) is built around the OWASP API Security Top 10 and goes deep on the flaws automated tools consistently miss: broken object-level authorisation (BOLA/IDOR), mass assignment, and business-logic abuse.',
    desc2:
      'We test REST, GraphQL and SOAP APIs the way an attacker would — enumerating objects, tampering with tokens, and chaining authorisation gaps into real impact. Using your Swagger/OpenAPI definitions (or discovering endpoints ourselves), we validate authentication, authorisation, rate limiting and data exposure across every route, then hand you verified, developer-ready findings and re-test the fixes for free.',
    conclusion:
      'If your product is API-first, your security testing should be too. Talk to us about an API VAPT scoped to your endpoints, authentication model and release cadence.',
    whyChooseTitle: 'Why choose Aesparrow for API VAPT',
    whyChoose: [
      { title: 'OWASP API Top 10 depth', description: 'BOLA, mass assignment and function-level auth tested by hand.' },
      { title: 'REST, GraphQL & SOAP', description: 'Coverage across every API style your platform ships.' },
      { title: 'Auth & token expertise', description: 'JWT, OAuth 2.0 and session flows scrutinised end to end.' },
      { title: 'Free remediation re-test', description: 'We verify fixes and update the report so you can prove closure.' },
    ],
    sections: [
      {
        title: 'Overview',
        kind: 'prose',
        description:
          'API Security Testing is an authorised, in-depth assessment of your API layer — authentication, authorisation, input handling, rate limiting and business logic. Because APIs expose data and functionality directly, small authorisation gaps can have outsized impact. We combine endpoint discovery, token and session analysis, and manual exploitation to find and prove the issues that matter.',
      },
      {
        title: 'What we test for',
        description: 'Built around the OWASP API Security Top 10 and the realities of modern API design.',
        kind: 'list',
        items: [
          { title: 'Broken Object Level Authorisation (BOLA/IDOR)', description: 'the #1 API risk' },
          { title: 'Broken authentication', description: 'weak JWT/OAuth flows, token handling' },
          { title: 'Broken function level authorisation', description: 'admin actions exposed to users' },
          { title: 'Mass assignment', description: 'over-permissive object binding' },
          { title: 'Excessive data exposure', description: 'over-returning sensitive fields' },
          { title: 'Lack of rate limiting', description: 'and resource exhaustion' },
          { title: 'Injection & SSRF', description: 'across parameters and payloads' },
          { title: 'Business logic abuse', description: 'workflow and pricing manipulation' },
          { title: 'Security misconfiguration', description: 'CORS, verbose errors, gateway rules' },
          { title: 'GraphQL-specific issues', description: 'introspection, batching, deep queries' },
        ],
      },
      {
        title: 'Our testing methodology',
        kind: 'grid',
        items: [
          { title: 'Discovery & spec review', description: 'We ingest Swagger/OpenAPI or enumerate endpoints, roles and auth flows.' },
          { title: 'Authentication analysis', description: 'JWT, OAuth 2.0 and session tokens examined for weaknesses and bypass.' },
          { title: 'Authorisation testing', description: 'Systematic BOLA/BFLA testing across objects, roles and tenants.' },
          { title: 'Manual exploitation', description: 'We chain findings into real impact — data access, privilege escalation.' },
          { title: 'Reporting & triage', description: 'Verified findings with CVSS, evidence and remediation guidance.' },
          { title: 'Remediation re-test', description: 'Fixes verified and the report updated at no extra cost.' },
        ],
      },
      {
        title: 'Framework mapping',
        kind: 'list',
        items: [
          { title: 'OWASP API Security Top 10', description: 'the API-specific risk baseline' },
          { title: 'OWASP ASVS', description: 'verification requirements for API controls' },
          { title: 'NIST SP 800-115', description: 'technical assessment methodology' },
          { title: 'MITRE ATT&CK', description: 'techniques for adversary-style testing' },
        ],
      },
      {
        title: 'Deliverables',
        kind: 'grid',
        items: [
          { title: 'Executive summary', description: 'API risk posture and priorities for leadership.' },
          { title: 'Technical findings', description: 'Endpoint, request/response evidence and root cause.' },
          { title: 'Risk ratings & CVSS', description: 'Impact-based severity you can act on.' },
          { title: 'Remediation guidance', description: 'Concrete fixes for your API and gateway config.' },
          { title: 'Re-test report', description: 'Verification that issues are genuinely resolved.' },
          { title: 'Compliance mapping', description: 'Evidence aligned to SOC 2, ISO 27001 and PCI DSS.' },
        ],
      },
    ],
    faqs: [
      { question: 'Do you test REST, GraphQL and SOAP APIs?', answer: 'Yes. We test all three, tailoring the approach to each — for example introspection, batching and deep-query abuse for GraphQL, and WSDL/operation review for SOAP.' },
      { question: 'Do you need our API documentation to test?', answer: 'It helps us go deeper faster — a Swagger/OpenAPI spec or Postman collection lets us cover every route. If you don’t have documentation, we can discover and enumerate endpoints ourselves.' },
      { question: 'What is BOLA and why does it matter so much?', answer: 'Broken Object Level Authorisation is when an API lets one user access another user’s data by changing an identifier. It is the most common and highest-impact API vulnerability, and it requires manual testing to find reliably — which is exactly what we do.' },
      { question: 'How do you handle authentication during testing?', answer: 'We work with you to obtain test accounts across roles and tenants so we can properly test authorisation boundaries, token handling and privilege escalation.' },
      { question: 'Is remediation re-testing included?', answer: 'Yes — once you have applied fixes we re-test them and issue an updated report confirming the risks are closed.' },
    ],
    metaTitle: 'API Security Testing (API VAPT) | Aesparrow',
    metaDescription: 'Expert API penetration testing to the OWASP API Top 10 — BOLA, auth, GraphQL & REST. Verified findings, CVSS, free re-test. Book a free consultation.',
    metaKeywords: 'api security testing, api vapt, api penetration testing, owasp api top 10, graphql security testing, rest api security',
    displayOrder: 11,
  },
  {
    slug: 'red-team-assessment',
    title: 'Red Team Assessment',
    headerTitle: 'Red Team Assessment',
    mainBannerUrl: '/images/vapt/red.jpg',
    desc1:
      'A penetration test answers "is this system vulnerable?" A red team assessment answers a harder, more valuable question: "if a determined attacker targeted our business, would we detect and stop them?" Aesparrow’s red team runs a goal-based, adversary-style simulation across people, process and technology — emulating real threat actors to test your detection and response, not just your patch levels.',
    desc2:
      'We agree an objective with you — access to a crown-jewel system, sensitive data, or a business-critical function — then work toward it the way a real adversary would: reconnaissance, initial access, privilege escalation, lateral movement and exfiltration, mapped to MITRE ATT&CK. Throughout, we measure how well your people and tooling detect and respond, and we hand your blue team a clear, prioritised roadmap to close the gaps.',
    conclusion:
      'Red teaming is the most realistic test of your security programme. If you already run regular penetration tests and want to know whether your defences actually hold against a motivated attacker, talk to us about a scoped red team engagement.',
    whyChooseTitle: 'Why choose Aesparrow for red teaming',
    whyChoose: [
      { title: 'Goal-based adversary emulation', description: 'We pursue real objectives across people, process and technology — not a checklist.' },
      { title: 'MITRE ATT&CK mapped', description: 'Every technique is mapped so your blue team can measure detection coverage.' },
      { title: 'Detection & response focus', description: 'We test whether you see and stop an attacker, then help you improve.' },
      { title: 'Safe, controlled execution', description: 'Clear rules of engagement and constant communication protect your operations.' },
    ],
    sections: [
      {
        title: 'Overview',
        kind: 'prose',
        description:
          'A red team assessment is a controlled, objective-driven simulation of a real-world attack. Rather than enumerating every vulnerability, we focus on reaching a defined goal the way a genuine adversary would — exposing not just technical weaknesses but gaps in monitoring, alerting and incident response.',
      },
      {
        title: 'What a red team engagement covers',
        description: 'A full-spectrum simulation across the attack lifecycle.',
        kind: 'list',
        items: [
          { title: 'Reconnaissance & OSINT', description: 'mapping your external footprint and people' },
          { title: 'Initial access', description: 'phishing, exposed services and valid credentials' },
          { title: 'Privilege escalation', description: 'from foothold to elevated access' },
          { title: 'Lateral movement', description: 'pivoting toward the objective' },
          { title: 'Defence evasion', description: 'testing your detection and alerting' },
          { title: 'Objective & exfiltration', description: 'proving impact against the agreed goal' },
        ],
      },
      {
        title: 'Framework mapping',
        kind: 'list',
        items: [
          { title: 'MITRE ATT&CK', description: 'techniques mapped for detection coverage' },
          { title: 'NIST SP 800-115', description: 'technical assessment methodology' },
          { title: 'TIBER-EU style objectives', description: 'threat-intelligence-led scoping where relevant' },
        ],
      },
      {
        title: 'Deliverables',
        kind: 'grid',
        items: [
          { title: 'Executive narrative', description: 'the attack story leadership needs to understand the risk.' },
          { title: 'Attack path & timeline', description: 'exactly how the objective was reached, step by step.' },
          { title: 'Detection gap analysis', description: 'what your tooling and team did and did not catch.' },
          { title: 'Prioritised remediation', description: 'concrete improvements for prevention and detection.' },
          { title: 'Blue-team debrief', description: 'a working session to transfer knowledge to your defenders.' },
        ],
      },
    ],
    faqs: [
      { question: 'How is a red team different from a penetration test?', answer: 'A penetration test aims to find as many vulnerabilities as possible in a defined scope. A red team assessment is objective-driven and stealthy — it tests whether your people and tooling can detect and stop a realistic, goal-focused attacker. Most mature organisations use both.' },
      { question: 'Will a red team engagement disrupt our operations?', answer: 'No. We operate under strict, agreed rules of engagement with constant communication and clear stop conditions, so the simulation is realistic without putting your business at risk.' },
      { question: 'Should we have a penetration test first?', answer: 'Usually yes. Red teaming is most valuable once basic vulnerabilities are already being managed, because it then measures detection and response rather than re-finding known issues.' },
      { question: 'Do you work with our internal security team?', answer: 'Yes. Red teaming is most valuable when paired with your blue team. We debrief them in detail and provide a roadmap to improve detection and response.' },
    ],
    metaTitle: 'Red Team Assessment Services | Aesparrow',
    metaDescription: 'Goal-based red team assessment and adversary simulation mapped to MITRE ATT&CK. Test your detection and response against a real attacker. Book a free consultation.',
    metaKeywords: 'red team assessment, red teaming services, adversary simulation, mitre att&ck, purple teaming, attack simulation',
    displayOrder: 12,
  },
  {
    slug: 'mobile-application-vapt',
    title: 'Mobile Application VAPT',
    headerTitle: 'Mobile Application VAPT',
    mainBannerUrl: '/images/vapt/mobile.jpg',
    desc1:
      'Your mobile app runs on devices you do not control, which makes it a uniquely exposed part of your attack surface. Aesparrow’s Mobile Application VAPT tests Android and iOS apps against the OWASP Mobile Top 10 — covering insecure data storage, weak cryptography, broken authentication and the client-server APIs behind them — using both static and dynamic analysis on real devices.',
    desc2:
      'We combine automated tooling with deep manual testing: reverse-engineering the app, inspecting local storage and traffic, bypassing root/jailbreak and SSL-pinning controls where possible, and probing the backend APIs the app depends on. Every finding is verified, rated by business impact, and written up so your developers can reproduce and fix it — with a free re-test once they do.',
    conclusion:
      'Whether you are launching a new app, meeting a customer security requirement, or preparing for compliance, a rigorous mobile assessment protects your users and your reputation. Talk to us about scoping a test around your platforms and release cycle.',
    whyChooseTitle: 'Why choose Aesparrow for Mobile VAPT',
    whyChoose: [
      { title: 'Android & iOS depth', description: 'Real-device testing with static and dynamic analysis across both platforms.' },
      { title: 'OWASP Mobile Top 10', description: 'Structured coverage of the risks that matter for mobile.' },
      { title: 'Backend API testing included', description: 'We test the APIs your app relies on, where most impact hides.' },
      { title: 'Free remediation re-test', description: 'We verify your fixes and re-issue the report.' },
    ],
    sections: [
      {
        title: 'Overview',
        kind: 'prose',
        description:
          'Mobile Application VAPT is an in-depth assessment of your Android and iOS apps and their supporting APIs. Because mobile apps run in a hostile environment, we test not only the code but how it stores data, handles cryptography, authenticates users, and communicates with your backend.',
      },
      {
        title: 'What we test for',
        description: 'Aligned to the OWASP Mobile Top 10 and OWASP MASVS.',
        kind: 'list',
        items: [
          { title: 'Insecure data storage', description: 'sensitive data in local files, databases or logs' },
          { title: 'Weak cryptography', description: 'improper key handling and weak algorithms' },
          { title: 'Insecure authentication', description: 'token handling, biometric and session flaws' },
          { title: 'Insecure communication', description: 'weak TLS and certificate/SSL-pinning bypass' },
          { title: 'Reverse engineering & tampering', description: 'code protection and anti-tampering' },
          { title: 'Backend API flaws', description: 'the server-side endpoints the app calls' },
        ],
      },
      {
        title: 'Tools & techniques we use',
        kind: 'list',
        items: [
          { title: 'MobSF', description: 'automated static and dynamic analysis' },
          { title: 'Frida & Objection', description: 'runtime instrumentation and control bypass' },
          { title: 'Burp Suite', description: 'intercepting and manipulating app traffic' },
          { title: 'Manual reverse engineering', description: 'APK/IPA analysis for deeper flaws' },
        ],
      },
      {
        title: 'Deliverables',
        kind: 'grid',
        items: [
          { title: 'Executive summary', description: 'Risk posture and priorities for leadership.' },
          { title: 'Technical findings', description: 'Reproducible steps, evidence and root cause.' },
          { title: 'Risk ratings & CVSS', description: 'Impact-based severity you can act on.' },
          { title: 'Remediation guidance', description: 'Specific fixes for mobile and backend teams.' },
          { title: 'Re-test report', description: 'Verification that issues are genuinely closed.' },
        ],
      },
    ],
    faqs: [
      { question: 'Do you test both Android and iOS?', answer: 'Yes. We test both platforms on real devices, tailoring the approach to each — including root/jailbreak and SSL-pinning bypass where feasible.' },
      { question: 'Do you test the APIs behind the app?', answer: 'Yes, and it is essential. Much of a mobile app’s risk lives in the server-side APIs it calls, so we assess those as part of the engagement.' },
      { question: 'Do you need our source code?', answer: 'Not necessarily. We can perform black-box testing on the compiled app, but a grey-box approach with source or a build speeds things up and increases coverage.' },
      { question: 'Is remediation re-testing included?', answer: 'Yes — once you have applied fixes we re-test them and re-issue the report confirming the risks are closed.' },
    ],
    metaTitle: 'Mobile Application VAPT (Android & iOS) | Aesparrow',
    metaDescription: 'Mobile app penetration testing for Android & iOS to the OWASP Mobile Top 10 — static & dynamic analysis, API testing, free re-test. Book a free consultation.',
    metaKeywords: 'mobile application vapt, android penetration testing, ios penetration testing, owasp mobile top 10, mobile app security testing',
    displayOrder: 13,
  },
  {
    slug: 'network-vapt',
    title: 'Network VAPT',
    headerTitle: 'Network VAPT',
    mainBannerUrl: '/images/vapt/security.jpg',
    desc1:
      'Your network is the terrain an attacker moves through. Aesparrow’s Network VAPT assesses your internal and external infrastructure — servers, firewalls, routers, services and segmentation — to find the misconfigurations, exposed services, weak protocols and missing patches that let attackers gain a foothold and move laterally. We simulate real-world attacks to show you how secure your network really is.',
    desc2:
      'We cover both perspectives: external testing of your internet-facing perimeter, and internal testing that models an attacker who already has a foothold. Findings are verified by hand, rated by business impact, and delivered with clear remediation guidance and a free re-test — mapped to NIST and CIS so the results hold up with your auditors.',
    conclusion:
      'Regular network testing is a foundation of any security programme and a common requirement for ISO 27001, SOC 2 and PCI DSS. Talk to us about scoping an internal, external or combined assessment for your environment.',
    whyChooseTitle: 'Why choose Aesparrow for Network VAPT',
    whyChoose: [
      { title: 'Internal & external coverage', description: 'We test the perimeter and model a foothold inside your network.' },
      { title: 'Real-world attack simulation', description: 'Manual exploitation and lateral-movement testing, not just scanning.' },
      { title: 'Compliance-ready reporting', description: 'Mapped to NIST and CIS for ISO 27001, SOC 2 and PCI DSS.' },
      { title: 'Free remediation re-test', description: 'We verify your fixes and re-issue the report.' },
    ],
    sections: [
      {
        title: 'Overview',
        kind: 'prose',
        description:
          'Network VAPT is a structured assessment of your infrastructure security. We identify weaknesses across servers, network devices, services and segmentation, then safely exploit them to demonstrate real-world impact — giving you a prioritised roadmap to harden your environment.',
      },
      {
        title: 'What we test for',
        kind: 'list',
        items: [
          { title: 'Misconfigurations', description: 'insecure services, defaults and hardening gaps' },
          { title: 'Open ports & exposed services', description: 'unnecessary attack surface' },
          { title: 'Weak protocols & encryption', description: 'legacy and insecure configurations' },
          { title: 'Missing patches', description: 'known-exploitable vulnerabilities' },
          { title: 'Segmentation & lateral movement', description: 'how far an attacker can pivot' },
          { title: 'Credential & authentication weaknesses', description: 'reused and weak credentials' },
        ],
      },
      {
        title: 'Framework mapping',
        kind: 'list',
        items: [
          { title: 'NIST SP 800-115', description: 'technical testing methodology' },
          { title: 'CIS Benchmarks', description: 'secure configuration baselines' },
          { title: 'MITRE ATT&CK', description: 'techniques for lateral-movement testing' },
        ],
      },
      {
        title: 'Deliverables',
        kind: 'grid',
        items: [
          { title: 'Executive summary', description: 'Risk posture and priorities for leadership.' },
          { title: 'Technical findings', description: 'Affected hosts, evidence and root cause.' },
          { title: 'Risk ratings & CVSS', description: 'Impact-based severity you can act on.' },
          { title: 'Remediation guidance', description: 'Specific hardening steps for your team.' },
          { title: 'Re-test report', description: 'Verification that issues are genuinely closed.' },
        ],
      },
    ],
    faqs: [
      { question: 'What is the difference between internal and external network testing?', answer: 'External testing assesses your internet-facing perimeter as an outside attacker would. Internal testing models an attacker who already has a foothold — through phishing or an insider — and measures how far they could move. Many organisations do both.' },
      { question: 'Will testing disrupt our network?', answer: 'We design engagements to avoid disruption, scheduling higher-risk tests in agreed windows and maintaining constant communication with your team.' },
      { question: 'How often should we run a network assessment?', answer: 'At least annually, and after significant infrastructure changes. Many compliance frameworks such as PCI DSS require regular testing.' },
      { question: 'Is remediation re-testing included?', answer: 'Yes — once you have applied fixes we re-test them and re-issue the report confirming the risks are closed.' },
    ],
    metaTitle: 'Network VAPT & Infrastructure Testing | Aesparrow',
    metaDescription: 'Internal & external network penetration testing to find misconfigurations, exposed services and lateral-movement paths. NIST/CIS mapped, free re-test. Book a consultation.',
    metaKeywords: 'network vapt, network penetration testing, infrastructure security testing, internal network testing, external network testing',
    displayOrder: 14,
  },
  {
    slug: 'ai-security-testing',
    title: 'AI & LLM Security Testing',
    headerTitle: 'AI & LLM Security Testing',
    mainBannerUrl: '/images/vapt/api.jpg',
    desc1:
      'AI is now part of your attack surface. Large language models, AI agents and autonomous workflows introduce risks that traditional testing was never designed to find — prompt injection, insecure tool use, training-data and prompt leakage, and unsafe automation that can act on a user’s behalf. Aesparrow’s AI & LLM Security Testing assesses your AI-powered features the way a real adversary would, aligned to the OWASP Top 10 for LLM Applications and the NIST AI Risk Management Framework.',
    desc2:
      'We test the whole AI stack: the model and its prompts, the retrieval and tool-calling layer, the APIs around it, and the guardrails meant to keep it safe. We attempt prompt injection and jailbreaks, probe for sensitive-data exposure, test whether an agent can be manipulated into unsafe actions, and check the classic application and API security of everything supporting it. You get verified findings, business-impact ratings and clear remediation — plus a free re-test once you have fixed them.',
    conclusion:
      'If you are shipping AI features — chatbots, copilots, agents or LLM APIs — you need testing built for how they actually fail. Talk to us about an AI security assessment scoped to your models and workflows, and about ISO 42001 readiness for AI governance.',
    whyChooseTitle: 'Why choose Aesparrow for AI security',
    whyChoose: [
      { title: 'Built for modern AI', description: 'LLM apps, agents and AI APIs — not generic testing bolted onto AI.' },
      { title: 'OWASP LLM & NIST AI RMF', description: 'Structured coverage of the risks unique to AI systems.' },
      { title: 'Full-stack assessment', description: 'Model, prompts, tools, APIs and guardrails — tested together.' },
      { title: 'Free remediation re-test', description: 'We verify your fixes and re-issue the report.' },
    ],
    sections: [
      {
        title: 'Overview',
        kind: 'prose',
        description:
          'AI & LLM Security Testing is an authorised assessment of your AI-powered features and the systems around them. Because AI introduces new, non-deterministic failure modes, we combine adversarial prompt testing with classic application and API security to give you a complete picture of AI risk.',
      },
      {
        title: 'What we test for',
        description: 'Aligned to the OWASP Top 10 for LLM Applications and NIST AI RMF.',
        kind: 'list',
        items: [
          { title: 'Prompt injection & jailbreaks', description: 'direct and indirect manipulation of model behaviour' },
          { title: 'Sensitive data exposure', description: 'prompt, training-data and context leakage' },
          { title: 'Insecure tool & plugin use', description: 'agents taking unsafe or unauthorised actions' },
          { title: 'Excessive agency', description: 'over-permissioned automation and workflows' },
          { title: 'Model & output handling', description: 'unsafe rendering, injection via responses' },
          { title: 'Supporting API & app security', description: 'the endpoints and app around the model' },
        ],
      },
      {
        title: 'Framework mapping',
        kind: 'list',
        items: [
          { title: 'OWASP Top 10 for LLM Applications', description: 'the AI-specific risk baseline' },
          { title: 'NIST AI Risk Management Framework', description: 'governance and risk alignment' },
          { title: 'ISO/IEC 42001', description: 'AI management system readiness' },
        ],
      },
      {
        title: 'Deliverables',
        kind: 'grid',
        items: [
          { title: 'Executive summary', description: 'AI risk posture and priorities for leadership.' },
          { title: 'Technical findings', description: 'Reproducible prompts, evidence and root cause.' },
          { title: 'Risk ratings', description: 'Impact-based severity for AI-specific issues.' },
          { title: 'Remediation guidance', description: 'Practical fixes for prompts, guardrails and code.' },
          { title: 'Re-test report', description: 'Verification that issues are genuinely closed.' },
        ],
      },
    ],
    faqs: [
      { question: 'What kinds of AI systems do you test?', answer: 'Chatbots and copilots, retrieval-augmented (RAG) applications, autonomous agents, and LLM/AI APIs — including the tools and integrations they can call.' },
      { question: 'Is prompt injection really a serious risk?', answer: 'Yes. Prompt injection — especially indirect injection through content the model ingests — can cause an AI system to leak data, ignore its guardrails, or take unsafe actions. It is the top risk in the OWASP LLM list and requires purpose-built testing.' },
      { question: 'Do you also test the normal application and APIs?', answer: 'Yes. Most real-world AI risk still comes from the surrounding application and API layer, so we assess those alongside the model-specific tests.' },
      { question: 'Can you help with ISO 42001 / AI governance?', answer: 'Yes — we can pair the technical assessment with ISO 42001 readiness so your AI governance holds up to customers and regulators.' },
    ],
    metaTitle: 'AI & LLM Security Testing (OWASP LLM) | Aesparrow',
    metaDescription: 'AI and LLM security testing for chatbots, agents and AI APIs — prompt injection, data leakage, unsafe automation. OWASP LLM & NIST AI RMF aligned. Book a consultation.',
    metaKeywords: 'ai security testing, llm security testing, prompt injection testing, ai penetration testing, owasp llm top 10, iso 42001',
    displayOrder: 15,
  },
  {
    slug: 'vciso-services',
    title: 'Virtual CISO (vCISO) Services',
    headerTitle: 'Virtual CISO (vCISO)',
    mainBannerUrl: '/images/services/cybersecurity-consulting.webp',
    desc1:
      'Not every organisation needs a full-time Chief Information Security Officer — but every organisation needs the leadership one provides. Aesparrow’s Virtual CISO (vCISO) service embeds senior security leadership directly into your business, giving you strategy, governance and executive-level direction without the cost of a full-time hire. We build and run a security programme aligned to your business goals, your customers’ expectations and the compliance frameworks you need to meet.',
    desc2:
      'Your vCISO owns the things that fall between engineering and the boardroom: a prioritised security roadmap, policies and standards, risk management, vendor and third-party assessments, customer security reviews, and board-level reporting. Whether you are answering enterprise security questionnaires, preparing for ISO 27001 or SOC 2, or simply maturing your posture, you get a seasoned practitioner steering the programme and translating technical risk into business decisions.',
    conclusion:
      'A vCISO gives fast-growing companies enterprise-grade security leadership on a flexible, affordable basis. Talk to us about an engagement scoped to your stage, sector and goals.',
    whyChooseTitle: 'Why choose Aesparrow as your vCISO',
    whyChoose: [
      { title: 'Senior leadership on demand', description: 'Experienced security executives, engaged flexibly — no full-time cost.' },
      { title: 'Business-aligned strategy', description: 'A roadmap tied to your goals, customers and compliance needs.' },
      { title: 'Board-ready reporting', description: 'Risk translated into decisions your leadership can act on.' },
      { title: 'Certification-ready', description: 'We prepare you for ISO 27001, SOC 2 and customer reviews.' },
    ],
    sections: [
      {
        title: 'Overview',
        kind: 'prose',
        description:
          'Our vCISO service provides ongoing security leadership: we assess where you are, define where you need to be, and run the programme that gets you there — governance, risk, policy, compliance and executive reporting, all aligned to your business.',
      },
      {
        title: 'What your vCISO delivers',
        kind: 'list',
        items: [
          { title: 'Security strategy & roadmap', description: 'a prioritised, business-aligned programme' },
          { title: 'Policies, standards & procedures', description: 'documentation that teams will actually follow' },
          { title: 'Risk management', description: 'identify, quantify and treat the risks that matter' },
          { title: 'Vendor & third-party risk', description: 'assess and manage supply-chain exposure' },
          { title: 'Customer security reviews', description: 'support for questionnaires and enterprise buyers' },
          { title: 'Board & executive reporting', description: 'clear, decision-focused updates' },
        ],
      },
      {
        title: 'Deliverables',
        kind: 'grid',
        items: [
          { title: 'Security roadmap', description: 'A prioritised, costed plan aligned to your goals.' },
          { title: 'Policy suite', description: 'The governance documentation your programme needs.' },
          { title: 'Risk register', description: 'A living view of your risks and treatments.' },
          { title: 'Executive reporting', description: 'Regular board-ready security updates.' },
          { title: 'Compliance readiness', description: 'Preparation for ISO 27001, SOC 2 and audits.' },
        ],
      },
    ],
    faqs: [
      { question: 'How is a vCISO different from a consultant?', answer: 'A consultant advises on a project; a vCISO owns and runs your security programme over time — accountable for strategy, governance, risk and reporting, and acting as your senior security point of contact.' },
      { question: 'Is a vCISO right for a small or mid-sized company?', answer: 'Especially so. It gives you enterprise-grade leadership on a fraction of a full-time salary, which is ideal when you are scaling, entering enterprise deals, or pursuing certification.' },
      { question: 'Can the vCISO help us pass customer security reviews?', answer: 'Yes. Handling security questionnaires, evidence and enterprise buyer reviews is a core part of the service.' },
      { question: 'How much time is included?', answer: 'Engagements are flexible — from a few days a month to a more hands-on programme — scoped to your needs and stage.' },
    ],
    metaTitle: 'Virtual CISO (vCISO) Services | Aesparrow',
    metaDescription: 'Senior security leadership on demand: strategy, governance, risk, vendor assessments and board reporting — plus ISO 27001 / SOC 2 readiness. Book a consultation.',
    metaKeywords: 'vciso, virtual ciso, security advisory, ciso as a service, security leadership, grc consulting',
    displayOrder: 16,
  },
  {
    slug: 'cloud-security-assessment',
    title: 'Cloud Security Assessment',
    headerTitle: 'Cloud Security Assessment',
    mainBannerUrl: '/images/vapt/cloud.webp',
    desc1:
      'The cloud does not fail the way old data centres did — it fails through misconfiguration. A single over-permissive IAM role, a public storage bucket or an exposed management port can undo everything else. Aesparrow’s Cloud Security Assessment reviews your AWS, Azure or GCP environment against the provider’s Well-Architected security guidance and the CIS Benchmarks, finding the configuration, identity and exposure issues that scanners and default settings leave behind.',
    desc2:
      'We assess identity and access management, network configuration, storage and encryption, logging and monitoring, and workload security — then show you exactly what an attacker could reach and how to lock it down. Findings are prioritised by real business impact and mapped to CIS and your compliance obligations, with clear, provider-specific remediation and a free re-test once you have applied the fixes.',
    conclusion:
      'Whether you are migrating, scaling, or preparing for SOC 2 or ISO 27001, a cloud security assessment gives you confidence that your environment is configured to keep attackers out. Talk to us about a review scoped to your cloud footprint.',
    whyChooseTitle: 'Why choose Aesparrow for cloud security',
    whyChoose: [
      { title: 'AWS, Azure & GCP depth', description: 'Provider-specific review, not a generic checklist.' },
      { title: 'CIS Benchmark aligned', description: 'Measured against recognised secure-configuration baselines.' },
      { title: 'Identity-first', description: 'We focus on IAM and exposure — where cloud breaches start.' },
      { title: 'Free remediation re-test', description: 'We verify your fixes and re-issue the report.' },
    ],
    sections: [
      {
        title: 'Overview',
        kind: 'prose',
        description:
          'A Cloud Security Assessment is a configuration and architecture review of your cloud environment. We evaluate identity, network, storage, logging and workload security against best practice and the CIS Benchmarks, and demonstrate the real-world impact of any gaps.',
      },
      {
        title: 'What we review',
        kind: 'list',
        items: [
          { title: 'Identity & access management', description: 'over-privilege, roles, keys and MFA' },
          { title: 'Network configuration', description: 'security groups, NACLs and exposure' },
          { title: 'Storage & encryption', description: 'public buckets and data protection' },
          { title: 'Logging & monitoring', description: 'CloudTrail/Activity logs and detection coverage' },
          { title: 'Workload & container security', description: 'compute, serverless and images' },
          { title: 'Secrets & key management', description: 'exposed credentials and key handling' },
        ],
      },
      {
        title: 'Framework mapping',
        kind: 'list',
        items: [
          { title: 'CIS Benchmarks', description: 'AWS, Azure and GCP secure-configuration baselines' },
          { title: 'Cloud Well-Architected security pillar', description: 'provider best practice' },
          { title: 'NIST SP 800-53 / 800-115', description: 'controls and technical testing' },
        ],
      },
      {
        title: 'Deliverables',
        kind: 'grid',
        items: [
          { title: 'Executive summary', description: 'Cloud risk posture and priorities for leadership.' },
          { title: 'Technical findings', description: 'Affected resources, evidence and root cause.' },
          { title: 'Risk ratings', description: 'Impact-based severity you can act on.' },
          { title: 'Remediation guidance', description: 'Provider-specific hardening steps.' },
          { title: 'Re-test report', description: 'Verification that issues are genuinely closed.' },
        ],
      },
    ],
    faqs: [
      { question: 'Which cloud providers do you assess?', answer: 'AWS, Microsoft Azure and Google Cloud Platform, using provider-specific tooling and the relevant CIS Benchmarks for each.' },
      { question: 'Is this a configuration review or a penetration test?', answer: 'It is primarily a configuration and architecture review, focused on the misconfigurations that cause most cloud breaches. We can combine it with penetration testing of cloud-hosted applications where needed.' },
      { question: 'Do you need access to our cloud accounts?', answer: 'A read-only assessment role gives the most thorough coverage. We can also work in a black-box mode against exposed assets, though coverage is lower.' },
      { question: 'Will this help with SOC 2 or ISO 27001?', answer: 'Yes. Findings map to those frameworks and the CIS Benchmarks, providing evidence that supports certification and customer reviews.' },
    ],
    metaTitle: 'Cloud Security Assessment (AWS, Azure, GCP) | Aesparrow',
    metaDescription: 'Cloud security & configuration review for AWS, Azure and GCP — IAM, exposure, encryption and logging, CIS-aligned. Free re-test. Book a free consultation.',
    metaKeywords: 'cloud security assessment, aws security assessment, azure security assessment, gcp security, cloud configuration review, cis benchmarks',
    displayOrder: 17,
  },
  {
    slug: 'soc-2-compliance',
    title: 'SOC 2 Compliance Consulting',
    headerTitle: 'SOC 2 Compliance',
    mainBannerUrl: '/images/services/grc.webp',
    desc1:
      'For SaaS and technology companies, SOC 2 has become the price of doing business with enterprise customers. But a SOC 2 report is only as valuable as the controls behind it — and getting there can feel opaque and slow. Aesparrow makes SOC 2 practical: we take you from gap assessment through control design, evidence and audit, building a programme your team can actually operate rather than a box-ticking exercise that falls apart after the report is signed.',
    desc2:
      'We work across all five Trust Services Criteria — Security, Availability, Processing Integrity, Confidentiality and Privacy — scoping the right criteria for your business, closing the gaps, and coordinating the independent CPA audit for both Type I and Type II. Along the way we handle policies, evidence collection, the required penetration testing, and readiness so the audit is a milestone you hit on schedule, not a scramble.',
    conclusion:
      'Whether this is your first SOC 2 or you want a smoother next cycle, we get you audit-ready faster and help you keep the report current. Talk to us about a SOC 2 readiness assessment for your business.',
    whyChooseTitle: 'Why choose Aesparrow for SOC 2',
    whyChoose: [
      { title: 'End-to-end delivery', description: 'Gap assessment to audit coordination — one accountable partner.' },
      { title: 'Controls you will keep', description: 'A programme your team can operate, not just pass once.' },
      { title: 'Type I & Type II', description: 'Support across both report types and all Trust Services Criteria.' },
      { title: 'VAPT included', description: 'The penetration testing SOC 2 expects, under one roof.' },
    ],
    sections: [
      {
        title: 'Overview',
        kind: 'prose',
        description:
          'SOC 2 is an attestation, performed by an independent CPA, that your controls meet the AICPA Trust Services Criteria. We guide you through scoping, gap remediation, evidence and audit — making the process predictable and the result durable.',
      },
      {
        title: 'The Trust Services Criteria',
        kind: 'list',
        items: [
          { title: 'Security', description: 'the mandatory common criteria' },
          { title: 'Availability', description: 'uptime and resilience commitments' },
          { title: 'Processing Integrity', description: 'complete, accurate processing' },
          { title: 'Confidentiality', description: 'protection of confidential data' },
          { title: 'Privacy', description: 'handling of personal information' },
        ],
      },
      {
        title: 'How we get you there',
        kind: 'grid',
        items: [
          { title: 'Readiness & gap assessment', description: 'Scope the right criteria and find the gaps.' },
          { title: 'Control design & implementation', description: 'Build controls your team can operate.' },
          { title: 'Policies & documentation', description: 'The evidence base auditors require.' },
          { title: 'Evidence collection', description: 'Streamlined, with tooling where it helps.' },
          { title: 'Penetration testing', description: 'The security testing SOC 2 expects.' },
          { title: 'Audit coordination', description: 'We manage the independent CPA audit end to end.' },
        ],
      },
    ],
    faqs: [
      { question: 'What is the difference between SOC 2 Type I and Type II?', answer: 'Type I assesses whether your controls are suitably designed at a point in time. Type II assesses whether they operated effectively over a period, usually three to twelve months. Enterprise customers typically want Type II.' },
      { question: 'How long does SOC 2 take?', answer: 'Readiness usually takes a few weeks to a few months depending on your starting point, followed by the audit observation window for Type II. We give you a realistic timeline up front.' },
      { question: 'Do we need a penetration test for SOC 2?', answer: 'While not strictly mandated, auditors and customers expect regular penetration testing as evidence of your security controls. We provide it as part of the engagement.' },
      { question: 'Who performs the actual audit?', answer: 'An independent licensed CPA firm issues the SOC 2 report. We prepare you and coordinate the audit, so the process is smooth and predictable.' },
    ],
    metaTitle: 'SOC 2 Compliance Consulting (Type I & II) | Aesparrow',
    metaDescription: 'SOC 2 readiness, control implementation, evidence and audit coordination for Type I & II across all Trust Services Criteria — VAPT included. Book a free consultation.',
    metaKeywords: 'soc 2 compliance, soc 2 consulting, soc 2 type ii, soc 2 readiness, trust services criteria, soc 2 audit',
    displayOrder: 18,
  },
  {
    slug: 'iso-27001-consulting',
    title: 'ISO 27001 Consulting & Readiness',
    headerTitle: 'ISO 27001 Consulting',
    mainBannerUrl: '/images/home-services/complience.jpg',
    desc1:
      'ISO 27001 is the international standard for an Information Security Management System (ISMS), and increasingly the baseline enterprise customers expect before they will trust you with their data. Aesparrow guides you through the entire journey — from gap assessment and risk treatment to policies, controls and audit readiness — so certification becomes a milestone you hit on schedule rather than a scramble.',
    desc2:
      'To be clear about roles: Aesparrow is a consulting and readiness partner, not a certification body. We build and operationalise your ISMS and prepare you for the external audit; the certificate itself is issued by an independent accredited certification body after their assessment. That independence is exactly what makes the certification credible — and our job is to make sure you pass it the first time.',
    conclusion:
      'Whether this is your first ISO 27001 or a smoother recertification, we make the process predictable and the ISMS something your team can actually run. Talk to us about a readiness assessment for your organisation.',
    whyChooseTitle: 'Why choose Aesparrow for ISO 27001',
    whyChoose: [
      { title: 'End-to-end guidance', description: 'Gap assessment to audit readiness with one accountable partner.' },
      { title: 'An ISMS you will keep', description: 'Controls and processes your team can operate, not shelfware.' },
      { title: 'Practitioner-led', description: 'Security experts, so your controls are effective, not just documented.' },
      { title: 'Faster to audit-ready', description: 'A clear, prioritised path to your certification audit.' },
    ],
    sections: [
      {
        title: 'Overview',
        kind: 'prose',
        description:
          'We help you scope, build and operate an ISO 27001 ISMS: defining scope and context, running risk assessment and treatment, implementing the Annex A controls that apply to you, producing the required documentation, and preparing you for the Stage 1 and Stage 2 certification audits carried out by an independent certification body.',
      },
      {
        title: 'How we get you there',
        kind: 'grid',
        items: [
          { title: 'Gap assessment', description: 'Measure your current state against the standard.' },
          { title: 'Risk assessment & treatment', description: 'Identify, evaluate and treat information risks.' },
          { title: 'Controls & documentation', description: 'Implement Annex A controls and the required ISMS docs.' },
          { title: 'Internal audit & management review', description: 'The Clause 9 activities the standard requires.' },
          { title: 'Audit readiness', description: 'Prepare you for the external Stage 1 & 2 audits.' },
          { title: 'Continual improvement', description: 'Keep the ISMS effective after certification.' },
        ],
      },
    ],
    faqs: [
      { question: 'Does Aesparrow issue the ISO 27001 certificate?', answer: 'No. Certification is issued by an independent, accredited certification body after their audit. Aesparrow provides the consulting, ISMS build and readiness that get you there — keeping the certification independent and credible.' },
      { question: 'How long does ISO 27001 take?', answer: 'Typically three to six months to become audit-ready depending on your starting point and scope, followed by the certification body Stage 1 and Stage 2 audits. We give you a realistic timeline up front.' },
      { question: 'Can you also run our internal audit?', answer: 'Yes. The standard requires an independent internal audit (Clause 9.2) separate from the external one, and we can perform it as your independent internal auditor.' },
    ],
    metaTitle: 'ISO 27001 Consulting & Readiness | Aesparrow',
    metaDescription: 'ISO 27001 consulting: ISMS build, gap assessment, risk treatment, controls and audit readiness. Practitioner-led readiness (we are not a certification body).',
    metaKeywords: 'iso 27001 consulting, iso 27001 implementation, isms consulting, iso 27001 readiness, iso 27001 gap assessment',
    displayOrder: 19,
  },
  {
    slug: 'iso-27001-internal-audit',
    title: 'ISO 27001 Internal Audit',
    headerTitle: 'ISO 27001 Internal Audit',
    mainBannerUrl: '/images/services/grc.webp',
    desc1:
      'ISO 27001 requires you to run internal audits of your ISMS at planned intervals (Clause 9.2) — and to keep them independent of the areas being audited. For most teams that independence is hard to achieve internally. Aesparrow acts as your outsourced, independent internal auditor: we assess whether your ISMS conforms to the standard and to your own policies, and whether it is actually working in practice.',
    desc2:
      'Our internal audit is practical, not box-ticking. We test controls against evidence, interview control owners, and surface the non-conformities and improvement opportunities before your external certification auditor does — so your Stage 2 or surveillance audit holds no surprises. You receive a clear findings report with root cause, risk rating and corrective-action guidance.',
    conclusion:
      'An independent internal audit is both a requirement of the standard and the best rehearsal for your external audit. Talk to us about scheduling your ISO 27001 internal audit.',
    whyChooseTitle: 'Why choose Aesparrow for internal audit',
    whyChoose: [
      { title: 'Genuine independence', description: 'An external, objective auditor satisfies the Clause 9.2 independence requirement.' },
      { title: 'Evidence-based', description: 'We test controls against real evidence, not just documentation.' },
      { title: 'No-surprises external audit', description: 'We find the gaps before your certification body does.' },
      { title: 'Actionable findings', description: 'Root cause, risk rating and corrective-action guidance.' },
    ],
    sections: [
      {
        title: 'Overview',
        kind: 'prose',
        description:
          'We plan and execute the internal audit programme required by ISO 27001: defining scope and criteria, testing the ISMS and Annex A controls against evidence, documenting non-conformities and opportunities for improvement, and supporting your management review.',
      },
      {
        title: 'What the internal audit covers',
        kind: 'list',
        items: [
          { title: 'ISMS clauses 4-10', description: 'context, leadership, planning, support, operation, evaluation' },
          { title: 'Annex A controls', description: 'the controls in your Statement of Applicability' },
          { title: 'Policy conformance', description: 'are your own policies being followed in practice' },
          { title: 'Evidence testing', description: 'sampling records to confirm controls operate' },
          { title: 'Corrective actions', description: 'tracking non-conformities to closure' },
        ],
      },
    ],
    faqs: [
      { question: 'Why use an external firm for internal audit?', answer: 'ISO 27001 requires internal audits to be objective and impartial. Using an independent firm like Aesparrow guarantees that independence and brings specialist expertise, which is difficult to achieve with internal staff auditing their own work.' },
      { question: 'Is this the same as the certification audit?', answer: 'No. The internal audit is your own required audit (Clause 9.2). The certification/external audit is performed separately by an accredited certification body. A strong internal audit is the best preparation for it.' },
      { question: 'How often should internal audits run?', answer: 'At least annually, and typically covering the full ISMS across a defined audit programme. We help you plan the schedule.' },
    ],
    metaTitle: 'ISO 27001 Internal Audit Services | Aesparrow',
    metaDescription: 'Independent ISO 27001 internal audit (Clause 9.2): evidence-based ISMS and Annex A control testing with clear, actionable findings. Prepare for your external audit.',
    metaKeywords: 'iso 27001 internal audit, isms internal audit, iso 27001 audit services, clause 9.2 internal audit',
    displayOrder: 20,
  },
  {
    slug: 'itgc-audit',
    title: 'ITGC Audit (IT General Controls)',
    headerTitle: 'ITGC Audit',
    mainBannerUrl: '/images/home-services/complience.jpg',
    desc1:
      'IT General Controls are the foundation your financial and application controls rest on — access management, change management, IT operations and backup, and system development. When ITGCs are weak, auditors cannot rely on the systems that produce your financial statements, and every downstream control is called into question. Aesparrow performs independent ITGC assessments that give your auditors, your board and your customers confidence in your control environment.',
    desc2:
      'We assess the design and operating effectiveness of your ITGCs across the domains that matter for SOX, SOC, and internal-audit purposes: logical access and segregation of duties, change and release management, job scheduling and monitoring, and backup and recovery. Findings are risk-rated and mapped to frameworks such as COBIT and the CIS Controls, with clear remediation your IT and finance teams can act on.',
    conclusion:
      'Whether you are supporting a financial audit, a SOC engagement, or maturing internal controls, a robust ITGC assessment removes doubt about your systems. Talk to us about scoping an ITGC review.',
    whyChooseTitle: 'Why choose Aesparrow for ITGC',
    whyChoose: [
      { title: 'Design & operating effectiveness', description: 'We test not just that controls exist, but that they work.' },
      { title: 'Framework-aligned', description: 'Mapped to COBIT and CIS Controls for auditor confidence.' },
      { title: 'Finance-and-IT literate', description: 'We bridge the gap between IT controls and audit needs.' },
      { title: 'Actionable remediation', description: 'Clear, prioritised fixes your teams can implement.' },
    ],
    sections: [
      {
        title: 'Overview',
        kind: 'prose',
        description:
          'An ITGC audit evaluates the general controls over your IT environment that underpin application and financial reporting controls. We review design and operating effectiveness across the core ITGC domains and provide evidence-based findings that support your financial, SOC or internal audits.',
      },
      {
        title: 'ITGC domains we assess',
        kind: 'list',
        items: [
          { title: 'Access to programs & data', description: 'authentication, authorisation, segregation of duties' },
          { title: 'Program change management', description: 'controlled, tested, approved changes' },
          { title: 'Program development', description: 'secure, governed system development' },
          { title: 'IT operations', description: 'job scheduling, monitoring, incident and backup' },
          { title: 'Backup & recovery', description: 'resilience and restorability of key systems' },
        ],
      },
    ],
    faqs: [
      { question: 'What is the difference between ITGC and application controls?', answer: 'ITGCs are the general controls over your IT environment (access, change, operations) that everything else depends on. Application controls are specific to a system or process. Weak ITGCs undermine reliance on application controls, which is why auditors test ITGCs first.' },
      { question: 'Do you support SOX and SOC engagements?', answer: 'Yes. Our ITGC assessments are designed to support financial (SOX-style), SOC, and internal-audit needs, and we align findings to recognised frameworks.' },
      { question: 'Who is this for?', answer: 'Any organisation whose auditors, customers or board need assurance over the IT controls behind financial reporting and critical systems.' },
    ],
    metaTitle: 'ITGC Audit — IT General Controls Assessment | Aesparrow',
    metaDescription: 'Independent ITGC audit: access, change management, IT operations and backup controls tested for design and operating effectiveness. COBIT/CIS aligned.',
    metaKeywords: 'itgc audit, it general controls, itgc assessment, sox itgc, cobit controls audit',
    displayOrder: 21,
  },
  {
    slug: 'third-party-risk-assessment',
    title: 'Third-Party Risk Assessment (TPRA)',
    headerTitle: 'Third-Party Risk Assessment',
    mainBannerUrl: '/images/services/grc.webp',
    desc1:
      'Your security is only as strong as your weakest vendor. Every supplier with access to your data or systems extends your attack surface, and regulators and enterprise customers increasingly expect you to manage that supply-chain risk formally. Aesparrow builds and runs your third-party risk assessment programme — assessing the vendors that matter, quantifying the risk they carry, and giving you a defensible, repeatable process.',
    desc2:
      'We tier your vendors by criticality and data access, assess their security posture through questionnaires, evidence review and, where warranted, technical validation, and translate the results into a clear risk picture with remediation and contractual recommendations. Whether you need a one-off assessment of a critical supplier or an ongoing TPRM programme, we make third-party risk manageable rather than overwhelming.',
    conclusion:
      'From onboarding due diligence to continuous monitoring, a structured TPRA programme protects you from risks you do not directly control. Talk to us about assessing your vendor ecosystem.',
    whyChooseTitle: 'Why choose Aesparrow for TPRA',
    whyChoose: [
      { title: 'Risk-based tiering', description: 'Focus effort on the vendors that actually carry risk.' },
      { title: 'Evidence, not just questionnaires', description: 'We validate claims, not just collect them.' },
      { title: 'Actionable output', description: 'Clear risk ratings, remediation and contract recommendations.' },
      { title: 'Programme or point-in-time', description: 'A one-off assessment or an ongoing TPRM process.' },
    ],
    sections: [
      {
        title: 'Overview',
        kind: 'prose',
        description:
          'Third-Party Risk Assessment evaluates the security and compliance risk your vendors introduce. We assess and tier suppliers, review their controls and evidence, and deliver a defensible risk picture that supports procurement, compliance and board oversight.',
      },
      {
        title: 'What we assess',
        kind: 'list',
        items: [
          { title: 'Vendor tiering', description: 'criticality and data-access based prioritisation' },
          { title: 'Security posture', description: 'controls, certifications and evidence review' },
          { title: 'Data & privacy handling', description: 'how your data is processed and protected' },
          { title: 'Fourth-party & concentration risk', description: 'sub-processors and dependencies' },
          { title: 'Contract & SLA review', description: 'security and breach-notification clauses' },
        ],
      },
    ],
    faqs: [
      { question: 'Do you assess our vendors or help us build the programme?', answer: 'Both. We can assess specific critical vendors directly, and we can design and operate an ongoing third-party risk management (TPRM) programme for your team to run.' },
      { question: 'How do you assess a vendor without their full cooperation?', answer: 'We combine questionnaires and evidence review with external signals and, where warranted, technical validation. Vendor cooperation improves depth, but we can still provide a meaningful risk view.' },
      { question: 'Does this help with compliance?', answer: 'Yes. Supplier risk management is required or expected by ISO 27001, SOC 2, DPDP, GDPR and many customer contracts, and our output provides the evidence.' },
    ],
    metaTitle: 'Third-Party & Vendor Risk Assessment (TPRA) | Aesparrow',
    metaDescription: 'Third-party risk assessment and TPRM: vendor tiering, security posture and evidence review with defensible risk ratings and remediation. Manage supply-chain risk.',
    metaKeywords: 'third party risk assessment, tpra, vendor risk assessment, tprm, supply chain security, third party risk management',
    displayOrder: 22,
  },
  {
    slug: 'pci-dss-readiness',
    title: 'PCI DSS Readiness & Gap Assessment',
    headerTitle: 'PCI DSS Readiness',
    mainBannerUrl: '/images/home-services/complience.jpg',
    desc1:
      'If your business stores, processes or transmits cardholder data, PCI DSS applies to you — and the fastest way to fail a formal assessment is to walk into it unprepared. Aesparrow provides PCI DSS readiness and gap assessment: we scope your cardholder data environment, measure you against the current PCI DSS requirements, and get you ready to pass, whether your validation is via self-assessment (SAQ) or a formal QSA-led assessment.',
    desc2:
      'A note on roles: Aesparrow is a security consulting and readiness partner. We help you scope, remediate and prepare; the formal Report on Compliance (RoC) and Attestation for larger merchants and service providers are issued by an independent PCI-authorised Qualified Security Assessor (QSA). We work alongside your QSA to make their assessment efficient — and if you validate by SAQ, we help you complete it accurately.',
    conclusion:
      'From defining scope and reducing it, to closing gaps and preparing evidence, we make PCI DSS achievable rather than daunting. Talk to us about a PCI DSS readiness assessment.',
    whyChooseTitle: 'Why choose Aesparrow for PCI readiness',
    whyChoose: [
      { title: 'Scope reduction', description: 'We help shrink your cardholder data environment to cut cost and risk.' },
      { title: 'Gap-to-ready', description: 'A clear, prioritised path to passing your validation.' },
      { title: 'SAQ or QSA support', description: 'We support both self-assessment and QSA-led routes.' },
      { title: 'Practical remediation', description: 'Security experts, so the fixes actually work.' },
    ],
    sections: [
      {
        title: 'Overview',
        kind: 'prose',
        description:
          'PCI DSS readiness assesses your cardholder data environment against the standard, identifies gaps, and prepares you for validation. We help define and reduce scope, remediate gaps, and assemble the evidence your SAQ or QSA assessment requires.',
      },
      {
        title: 'How we help',
        kind: 'grid',
        items: [
          { title: 'Scoping & CDE definition', description: 'Map where cardholder data lives and flows.' },
          { title: 'Scope reduction', description: 'Segment and tokenise to shrink PCI scope.' },
          { title: 'Gap assessment', description: 'Measure against current PCI DSS requirements.' },
          { title: 'Remediation support', description: 'Close technical and process gaps.' },
          { title: 'Evidence preparation', description: 'Assemble what your assessment needs.' },
          { title: 'QSA coordination', description: 'Work alongside your QSA for an efficient assessment.' },
        ],
      },
    ],
    faqs: [
      { question: 'Is Aesparrow a QSA?', answer: 'No. We are a security consulting and readiness partner. Formal PCI DSS validation for larger entities is performed by an independent PCI-authorised QSA. We prepare you, reduce your scope, and work alongside your QSA — or help you complete your SAQ accurately.' },
      { question: 'Can you reduce our PCI scope?', answer: 'Often, yes. Through segmentation, tokenisation and process changes we can reduce the size of your cardholder data environment, which lowers cost, effort and risk.' },
      { question: 'Which SAQ applies to us?', answer: 'It depends on how you handle card data. Part of our readiness work is determining the correct validation route and SAQ type for your business.' },
    ],
    metaTitle: 'PCI DSS Readiness & Gap Assessment | Aesparrow',
    metaDescription: 'PCI DSS readiness and gap assessment: scoping, scope reduction, remediation and evidence prep for SAQ or QSA-led validation. Practitioner-led (we are not a QSA).',
    metaKeywords: 'pci dss readiness, pci dss gap assessment, pci dss consulting, cardholder data environment, pci scope reduction',
    displayOrder: 23,
  },
  {
    slug: 'hipaa-compliance',
    title: 'HIPAA Compliance Consulting',
    headerTitle: 'HIPAA Compliance',
    mainBannerUrl: '/images/services/grc.webp',
    desc1:
      'If your organisation handles protected health information (PHI), HIPAA is not optional — and its Security, Privacy and Breach Notification Rules carry real penalties. Aesparrow helps covered entities and business associates achieve and demonstrate HIPAA compliance through practical risk analysis, safeguard implementation and audit-ready documentation, without drowning your team in paperwork.',
    desc2:
      'We start with the security risk analysis HIPAA requires, then help you implement the administrative, physical and technical safeguards that address your real risks, build the policies and procedures the rules expect, and prepare the evidence you would need in an audit or after an incident. The result is a defensible compliance posture that protects both your patients and your business.',
    conclusion:
      'Whether you are a healthcare provider, a health-tech company, or a vendor handling PHI, we make HIPAA practical and defensible. Talk to us about a HIPAA readiness assessment.',
    whyChooseTitle: 'Why choose Aesparrow for HIPAA',
    whyChoose: [
      { title: 'Risk-analysis first', description: 'We start where HIPAA does — a real security risk analysis.' },
      { title: 'Safeguards that fit', description: 'Administrative, physical and technical controls scoped to you.' },
      { title: 'Audit-ready evidence', description: 'Documentation you can stand behind in an audit or breach.' },
      { title: 'For entities & associates', description: 'Support for covered entities and business associates alike.' },
    ],
    sections: [
      {
        title: 'Overview',
        kind: 'prose',
        description:
          'HIPAA compliance consulting helps you meet the Security, Privacy and Breach Notification Rules. We perform the required risk analysis, help implement safeguards, build policies and procedures, and prepare the documentation that demonstrates compliance.',
      },
      {
        title: 'What we cover',
        kind: 'list',
        items: [
          { title: 'Security risk analysis', description: 'the assessment HIPAA explicitly requires' },
          { title: 'Administrative safeguards', description: 'policies, training and workforce controls' },
          { title: 'Physical safeguards', description: 'facility and device protections' },
          { title: 'Technical safeguards', description: 'access, audit, integrity and transmission security' },
          { title: 'Breach readiness', description: 'incident response and notification procedures' },
        ],
      },
    ],
    faqs: [
      { question: 'Does Aesparrow certify HIPAA compliance?', answer: 'HIPAA has no official certification. Compliance is demonstrated through risk analysis, safeguards and documentation. We help you build and evidence that posture so you can attest to it and withstand an audit.' },
      { question: 'We are a vendor to a healthcare company — does HIPAA apply to us?', answer: 'If you handle PHI on behalf of a covered entity, you are a business associate and HIPAA applies. We support business associates as well as covered entities.' },
      { question: 'What is the most common HIPAA gap?', answer: 'A missing or inadequate security risk analysis. It is both the most common finding and the foundation everything else builds on, so it is where we start.' },
    ],
    metaTitle: 'HIPAA Compliance Consulting | Aesparrow',
    metaDescription: 'HIPAA compliance consulting: security risk analysis, safeguards, policies and breach readiness for covered entities and business associates handling PHI.',
    metaKeywords: 'hipaa compliance, hipaa consulting, hipaa risk analysis, hipaa security rule, phi protection, business associate hipaa',
    displayOrder: 24,
  },
  {
    slug: 'data-privacy-consulting',
    title: 'Data Privacy Consulting (GDPR & DPDP)',
    headerTitle: 'Data Privacy (GDPR & DPDP)',
    mainBannerUrl: '/images/home-services/complience.jpg',
    desc1:
      'Data-protection law now reaches almost every business. The EU GDPR and India DPDP Act, along with regimes worldwide, give individuals real rights over their data and impose real penalties for getting it wrong. Aesparrow helps you understand what personal data you hold, put the right controls and processes around it, and demonstrate accountability to regulators, customers and partners.',
    desc2:
      'We map your data flows, assess your processing against the applicable law, and help you operationalise privacy: lawful bases and consent, data-subject and data-principal rights, records of processing, data protection impact assessments, breach procedures, and vendor and cross-border transfer controls. The goal is privacy that is built into how you work, not a policy that sits unread on a shelf.',
    conclusion:
      'Whether you are preparing for GDPR, India DPDP, or a mix of global regimes, we make data privacy practical and defensible. Talk to us about a privacy gap assessment.',
    whyChooseTitle: 'Why choose Aesparrow for data privacy',
    whyChoose: [
      { title: 'Multi-regime', description: 'GDPR, India DPDP and the global privacy regimes that apply to you.' },
      { title: 'Data-flow driven', description: 'We start from what data you actually hold and where it goes.' },
      { title: 'Operational, not just policy', description: 'Privacy built into processes your teams will follow.' },
      { title: 'Security-integrated', description: 'Privacy and security handled together, by one partner.' },
    ],
    sections: [
      {
        title: 'Overview',
        kind: 'prose',
        description:
          'Data privacy consulting helps you comply with GDPR, the India DPDP Act and other regimes. We map personal data, assess your processing, and help you implement the rights, records, assessments and controls that demonstrate accountability.',
      },
      {
        title: 'What we help with',
        kind: 'list',
        items: [
          { title: 'Data mapping & inventory', description: 'know what personal data you hold and where' },
          { title: 'Gap assessment', description: 'measure processing against applicable law' },
          { title: 'Rights & consent', description: 'data-subject / data-principal request handling' },
          { title: 'DPIAs & records', description: 'impact assessments and records of processing' },
          { title: 'Breach & transfer controls', description: 'notification procedures and cross-border transfers' },
        ],
      },
    ],
    faqs: [
      { question: 'Do we need to comply with both GDPR and DPDP?', answer: 'It depends on who your data subjects are and where you operate. Many companies fall under multiple regimes. Part of our work is determining exactly which laws apply and building a programme that satisfies all of them efficiently.' },
      { question: 'Do you act as our Data Protection Officer?', answer: 'We can provide DPO-as-a-service or advisory support, and help you meet the DPO or equivalent requirements where they apply.' },
      { question: 'How does privacy relate to ISO 27701?', answer: 'ISO 27701 extends ISO 27001 into a Privacy Information Management System. If you are pursuing it, our privacy and ISO work align directly, and we can support both.' },
    ],
    metaTitle: 'Data Privacy Consulting — GDPR & DPDP | Aesparrow',
    metaDescription: 'Data privacy consulting for GDPR and India DPDP: data mapping, gap assessment, rights, DPIAs and breach readiness. Build accountable, operational privacy.',
    metaKeywords: 'data privacy consulting, gdpr consulting, dpdp compliance, dpdp act, privacy gap assessment, data protection consulting',
    displayOrder: 25,
  },
];

export const LANDING_SERVICES: Service[] = RAW.map((s) => ({
  id: s.slug, slug: s.slug, title: s.title, headerTitle: s.headerTitle,
  desc1: s.desc1, desc2: s.desc2, conclusion: s.conclusion, mainBannerUrl: s.mainBannerUrl,
  whyChooseTitle: s.whyChooseTitle, whyChoose: s.whyChoose, sections: s.sections, faqs: s.faqs,
  status: 'PUBLISHED', metaTitle: s.metaTitle, metaDescription: s.metaDescription,
  metaKeywords: s.metaKeywords, subServices: [],
}));

export function getLandingService(slug: string): Service | null {
  return LANDING_SERVICES.find((s) => s.slug.toLowerCase() === slug.toLowerCase()) ?? null;
}
