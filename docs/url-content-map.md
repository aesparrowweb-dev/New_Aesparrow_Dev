# URL & Content Map — old aesparrow.com → new site

Old routes 301-redirect to their new equivalents (`next.config.mjs`), so every legacy URL still works.

| Old URL | New URL | Notes |
|---|---|---|
| https://aesparrow.com/home | http://localhost/ | 301 redirect → homepage (hero video, offerings, stats, why-choose, testimonials, clients) |
| https://aesparrow.com/about | http://localhost/about | About sections (who/mission/vision/approach + images), why-choose, certifications |
| https://aesparrow.com/industries | http://localhost/industries | 7 industry cards with images; each links to a detail page (new) |
| https://aesparrow.com/blogs | http://localhost/blogs | Blog list with images |
| https://aesparrow.com/career | http://localhost/career | Job list + application form with CV upload |
| https://aesparrow.com/contact | http://localhost/contact | First-party contact form (replaces the external Vercel form) |
| https://aesparrow.com/privacy-policy | http://localhost/privacy-policy | Legal page; /terms-of-services also redirects here |

## Services (4) and sub-services (17) — exact slug parity

### Cybersecurity Consulting Services
- Old: `https://aesparrow.com/service/cybersecurity-consulting-services` → New: `http://localhost/services/cybersecurity-consulting-services` (301 from old path)
- Banner image: `/images/services/cybersecurity-consulting.webp` ✅
- Content: desc1/desc2/conclusion, "Why Choose AESPARROW for Cybersecurity Consulting?" grid (4 cards with legacy icons)

| Sub-service | Old URL | New URL | Image | Sections |
|---|---|---|---|---|
| Risk Assessment | /service/cybersecurity-consulting-services/risk-assessment | /services/cybersecurity-consulting-services/risk-assessment | `/images/sub-services/risk.jpg` ✅ | Our Risk Assessment Service Includes; Key Benefits of Risk Assessment |
| Policy Development | /service/cybersecurity-consulting-services/policy-development | /services/cybersecurity-consulting-services/policy-development | `/images/sub-services/policy.jpg` ✅ | Our Policy Development Service Includes; Key Benefits of Policy Development; Key Benefits of Cybersecurity Policy Development |
| Security Architecture Review | /service/cybersecurity-consulting-services/security-architecture-review | /services/cybersecurity-consulting-services/security-architecture-review | `/images/sub-services/security-architecture.jpg` ✅ | Our Security Architecture Review Service Includes; Security Architecture Review; Key Benefits of Security Architecture Review |
| vCISO (Virtual CISO) Services | /service/cybersecurity-consulting-services/vciso-services | /services/cybersecurity-consulting-services/vciso-services | `/images/sub-services/visco.jpg` ✅ | Our vCISO Service Includes; Key Benefits of vCISO Services |

### VAPT Services (Vulnerability Assessment & Penetration Testing)
- Old: `https://aesparrow.com/service/vapt-services` → New: `http://localhost/services/vapt-services` (301 from old path)
- Banner image: `/images/services/vapt.jpg` ✅
- Content: desc1/desc2, "Why Choose AESPARROW’s VAPT Services?" grid (5 cards with legacy icons)

| Sub-service | Old URL | New URL | Image | Sections |
|---|---|---|---|---|
| Web Application Testing | /service/vapt-services/web-application-testing | /services/vapt-services/web-application-testing | `/images/sub-services/web.jpg` ✅ | What We Test For; Tools We Use; Methodology |
| Mobile Application Testing (Android/iOS) | /service/vapt-services/mobile-application-testing | /services/vapt-services/mobile-application-testing | `/images/sub-services/mobile.webp` ✅ | What We Test For; Tools We Use; Methodology |
| API Security Testing | /service/vapt-services/api-security-testing | /services/vapt-services/api-security-testing | `/images/sub-services/api_security.png` ✅ | What We Test For; Tools We Use; Methodology |
| Network & Server VAPT (Internal & External) | /service/vapt-services/Network-and-Server-VAPT | /services/vapt-services/Network-and-Server-VAPT | `/images/sub-services/network.png` ✅ | What We Test For; Tools We Use; Methodology |
| Cloud Security Testing | /service/vapt-services/cloud-security-testing | /services/vapt-services/cloud-security-testing | `/images/sub-services/cloud_security.jpg` ✅ | What We Test For; Tools We Use; Methodology |

### GRC Services (Governance, Risk, and Compliance)
- Old: `https://aesparrow.com/service/governance-risk-and-compliance` → New: `http://localhost/services/governance-risk-and-compliance` (301 from old path)
- Banner image: `/images/services/grc.webp` ✅
- Content: desc1/desc2/conclusion, "Why Choose AESPARROW for GRC Services?" grid (4 cards with legacy icons)

| Sub-service | Old URL | New URL | Image | Sections |
|---|---|---|---|---|
| Governance & Security Policy Design | /service/governance-risk-and-compliance/governance-and-security-policy-design | /services/governance-risk-and-compliance/governance-and-security-policy-design | `/images/sub-services/governence.jpg` ✅ | Our Security Policy Design Service Includes; Key Benefits of Governance & Security Policy Design |
| Compliance Audits | /service/governance-risk-and-compliance/compliance-audits | /services/governance-risk-and-compliance/compliance-audits | `/images/sub-services/complience.jpg` ✅ | Our Compliance Audit Service Includes; Key Benefits of Compliance Audits |
| Internal Audit Services | /service/governance-risk-and-compliance/internal-audit-services | /services/governance-risk-and-compliance/internal-audit-services | `/images/sub-services/internal_audit.jpg` ✅ | Our Internal Audit Service Includes; Key Benefits of Internal Audit Services |
| Cyber Resilience Drills | /service/governance-risk-and-compliance/cyber-resilience-drills | /services/governance-risk-and-compliance/cyber-resilience-drills | `/images/sub-services/cyber-resiliences.jpg` ✅ | Our Cyber Resilience Drills Service Includes; Key Benefits of Cyber Resilience Drills |

### Other Services
- Old: `https://aesparrow.com/service/other-services` → New: `http://localhost/services/other-services` (301 from old path)
- Banner image: `/images/services/other.jpg` ✅
- Content: desc1/desc2, "Why Choose AESPARROW for Other Services?" grid (4 cards with legacy icons)

| Sub-service | Old URL | New URL | Image | Sections |
|---|---|---|---|---|
| Source Code Review | /service/other-services/source-code-review | /services/other-services/source-code-review | `/images/sub-services/source-code.webp` ✅ | Our Source Code Review Service Includes; Key Benefits of Source Code Review |
| DevSecOps Integration | /service/other-services/devsecops-integration | /services/other-services/devsecops-integration | `/images/sub-services/devsocops.jpg` ✅ | Our DevSecOps Integration Service Includes; Key Benefits of DevSecOps Integration |
| Security Awareness Training | /service/other-services/security-awarness-training | /services/other-services/security-awarness-training | `/images/sub-services/security-awarness.jpg` ✅ | Our Security Awareness Training Service Includes; Key Benefits of Security Awareness Training |
| Red Teaming | /service/other-services/red-teaming | /services/other-services/red-teaming | `/images/sub-services/red_team.jpg` ✅ | Our Red Teaming Service Includes; Key Benefits |

## Blogs (3, from legacy blogsData.json)

| Blog | Old URL | New URL | Image |
|---|---|---|---|
| Critical Veeam Vulnerability Exploited to Spread Akira and F | /blogs/critical-veeam-vulnerability-exploited-to-spread-akira-and-fog-ransomware | /blogs/critical-veeam-vulnerability-exploited-to-spread-akira-and-fog-ransomware | `/images/blogs/ransomware-attack.webp` ✅ |
| OilRig Exploits Windows Kernel Flaw in Espionage Campaign Ta | /blogs/oilrig-exploits-windows-kernel-flaw-in-espionage-campaign-targeting-uae-and-gulf | /blogs/oilrig-exploits-windows-kernel-flaw-in-espionage-campaign-targeting-uae-and-gulf | `/images/blogs/cyberattac.webp` ✅ |
| Supply Chain Attacks Can Exploit Entry Points in Python, npm | /blogs/supply-chain-attacks-can-exploit-entry-points-in-python-npm-and-open-source-ecosystems | /blogs/supply-chain-attacks-can-exploit-entry-points-in-python-npm-and-open-source-ecosystems | `/images/blogs/software-bugs.webp` ✅ |

## Redirect rules (next.config.mjs)

```
/home                     → /            (301)
/service/:slug            → /services/:slug        (301)
/service/:slug/:subSlug   → /services/:slug/:subSlug (301)
/terms-of-services        → /privacy-policy         (301)
```

## Content storage

All of the above is seeded into the CMS (PostgreSQL via `prisma/seed.ts` + `seed-data/legacy-content.ts`) and editable in the admin. The header mega-menu and the services page also carry a static fallback (`src/lib/services-fallback.ts`) so they render even if the API is down.
