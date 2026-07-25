# Marketing Guide

For the marketing team. See `docs/marketing-and-integrations.md` for the technical tracking/CRM setup.

## Product overview

Aesparrow Consulting is a practitioner-led cybersecurity firm: penetration testing (VAPT), security advisory (vCISO, architecture review), and compliance (ISO 27001, SOC 2, GRC). The website is the primary lead-generation channel — a fast, SEO-strong marketing site with a CMS-driven admin and full conversion tracking.

## Target audience & personas

| Persona | Role | Cares about | Trigger |
|---|---|---|---|
| **Security-conscious CTO/CISO** | Tech leadership (SaaS, fintech) | Risk reduction, compliance, credible practitioners | Audit, incident, customer security questionnaire |
| **Compliance owner** | GRC / IT manager | ISO 27001 / SOC 2 certification | Sales blocker, renewal, regulation |
| **Founder / ops (SMB)** | Non-technical decision-maker | Trust, clear outcomes, fixed scope | Client requirement, breach fear |
| **Procurement** | Buyer | Case studies, certifications, references | RFP / vendor evaluation |

## Core features (site)

CMS-managed services/industries/case studies/blog, contact + newsletter capture, careers with CV upload, trust signals (certifications, client logos, testimonials), and a live-editable admin.

## Customer journey & funnel

```mermaid
flowchart LR
  A["Awareness<br/>SEO · AI answers · social · ads"] --> B["Interest<br/>service/industry/blog pages"]
  B --> C["Consideration<br/>case studies · certifications · FAQs"]
  C --> D["Intent<br/>Contact form / quote"]
  D --> E["Lead<br/>Odoo CRM + email alert"]
  E --> F["Customer<br/>engagement"]
```

## Analytics events (already wired)

| Event | Fires when | Platforms |
|---|---|---|
| `page_view` | every navigation | GA4/GTM (+ first-party tracker) |
| `generate_lead` / `Lead` | contact form submit | GA4, Google Ads, Meta (browser + server CAPI) |
| `contact` / `Contact` | contact form submit | dataLayer + Meta |
| `sign_up` / `CompleteRegistration` | newsletter subscribe | GA4 + Meta |
| `view_content` / `ViewContent` | key content views | dataLayer + Meta |

Server-side conversions (Meta CAPI + GA4 MP) are de-duplicated with the browser events for accuracy. Configure IDs in **Admin → Marketing**.

## UTM strategy

Tag every campaign link: `?utm_source=<google|linkedin|newsletter>&utm_medium=<cpc|social|email>&utm_campaign=<name>&utm_content=<variant>`. **Backlog:** persist `utm_*`/`gclid`/`fbclid` on the lead for closed-loop attribution (see audit action plan).

## Landing pages

Use intent-specific pages (see `SEO_GUIDE.md`) with one primary CTA ("Book a free assessment"), trust block, FAQ, and a lead form. A/B test headlines and CTAs.

## Campaign ideas

- Google Ads on high-intent terms ("penetration testing company", "ISO 27001 consultant") → dedicated landing pages.
- LinkedIn to CTO/CISO/GRC titles → case-study lead magnets.
- Retargeting (Meta/Google) for service-page visitors who didn't convert.
- Compliance-season pushes (SOC 2 / ISO renewals).

## Email marketing

Newsletter capture feeds the subscriber list; connect it to an ESP or Odoo Email Marketing via the webhook fan-out. Nurture sequences: welcome → case study → service explainer → offer.

## Social media

Repurpose blog/case-study content; publish certifications and outcomes; link back to service pages. Keep `sameAs` profiles in `site-info.ts` accurate for entity/knowledge-panel signals.

## Feature highlights to promote

Practitioner-led team, measurable outcomes, certifications, industry specialisation, fast turnaround, and a transparent engagement model.
