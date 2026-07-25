# SEO Guide

For the SEO/content team. The platform ships strong technical SEO (see `PRODUCTION_AUDIT.md` §6); this guide covers strategy and day-to-day work.

## Website structure

Home · About · Services (with sub-services) · Industries · Case Studies · Blogs & Insights · Careers · Contact · Privacy. Each service and industry is its own indexable page with challenges/solutions and offerings.

## URL strategy

- Clean, lowercase, hyphenated paths: `/services/<slug>/<sub-slug>`, `/industries/<slug>`, `/blogs/<slug>`.
- One canonical per page (set in metadata). Old Angular URLs (`/service/...`, `/home`, `/terms-of-services`) 301 to the new paths via `next.config` + the admin **Redirects** manager.
- Never change a live slug without adding a 301 in Admin → Redirects.

## Metadata strategy

- Every page sets `title`, `description`, `canonical`, OpenGraph + Twitter. Titles use the `%s · Aesparrow Consulting` template.
- Content editors fill the `meta_*` fields per item in the admin; the frontend renders them automatically.
- Add a per-page OG image where possible (currently text-only OG on many routes — a backlog item).

## Structured data (Schema.org)

Already emitted: Organization + ProfessionalService, WebSite + SearchAction, Service + OfferCatalog, BreadcrumbList, FAQPage, Article. Keep NAP (name/address/phone) consistent — it's centralised in `lib/seo/site-info.ts`. Validate with Google's Rich Results Test after launch.

## AEO / GEO (answer & generative engines)

- `/llms.txt` gives ChatGPT/Perplexity/Claude/AI Overviews a clean, citable site map — keep it accurate.
- `robots.txt` welcomes AI crawlers (GPTBot, PerplexityBot, ClaudeBot, Google-Extended, …). Flip to disallow only if policy changes.
- Structure content with clear H1/H2s, FAQs (FAQPage schema), and concise, factual answers — these are what answer engines lift.

## Content guidelines

- One clear H1 per page; descriptive H2/H3s.
- Front-load the answer; write for humans first.
- Alt text on every image; descriptive link text (no "click here").
- Target one primary keyword + a small cluster per page; avoid cannibalisation.

## Internal linking

- Link services ↔ industries ↔ case studies ↔ relevant blogs.
- Use the mega-menu + footer "Easy Links" for the money pages.
- Add contextual in-body links from blogs to service pages.

## Keyword mapping (starter)

| Page | Primary intent |
|---|---|
| `/services/vapt-services` | "VAPT services", "penetration testing company" |
| `/services/cybersecurity-consulting-services` | "cybersecurity consulting", "vCISO" |
| `/services/governance-risk-and-compliance` | "ISO 27001 consultant", "GRC services" |
| `/industries/<x>` | "<industry> cybersecurity/compliance" |
| `/blogs/*` | informational long-tail feeding the service pages |

## Landing page recommendations

Build intent-specific landing pages (e.g. "ISO 27001 certification", "Web application penetration testing") with a single primary CTA, trust signals (certs, logos, outcomes), an FAQ block (FAQPage schema), and a lead form. Wire each to a UTM + conversion event (see `MARKETING_GUIDE.md`).

## Technical SEO checklist

- [ ] Lighthouse SEO ≥ 95 on Home/Service/Blog/Industry.
- [ ] Core Web Vitals: LCP < 2.5 s, CLS < 0.1, INP < 200 ms (migrate images to `next/image` with width/height).
- [ ] `sitemap.xml` submitted to Search Console + Bing; `lastmod` accurate.
- [ ] `robots.txt` correct; no accidental `noindex` on money pages.
- [ ] Verify one Rich Result per schema type.
- [ ] Fix any 404s; ensure 301s for changed URLs.
- [ ] Mobile-friendly + HTTPS (enable TLS before launch).
