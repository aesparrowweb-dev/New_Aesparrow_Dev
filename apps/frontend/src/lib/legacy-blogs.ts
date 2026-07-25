// AUTO-GENERATED from apps/backend/prisma/seed-data/legacy-content.ts.
// Static fallback so /blogs, /blogs/[slug], and the homepage blog strip always
// render even when the API is unreachable or unseeded.
import type { Blog } from './blog';

interface LegacyBlog {
  slug: string;
  title: string;
  category: string;
  postedDate: string;
  imageUrl: string | null;
  description: string;
}

const LEGACY_BLOGS: LegacyBlog[] = [
  {
    "slug": "critical-veeam-vulnerability-exploited-to-spread-akira-and-fog-ransomware",
    "title": "Critical Veeam Vulnerability Exploited to Spread Akira and Fog Ransomware",
    "category": "Latest Threats & Trends",
    "postedDate": "2025-06-18",
    "imageUrl": "/images/blogs/ransomware-attack.webp",
    "description": "Threat actors are actively attempting to exploit a now-patched security flaw in Veeam Backup & Replication to deploy Akira and Fog ransomware.Threat actors are actively attempting to exploit a now-patched security flaw in Veeam Backup & Replication to deploy Akira and Fog ransomware.Threat actors are actively attempting to exploit a now-patched security flaw in Veeam Backup & Replication to deploy Akira and Fog ransomware.Threat actors are actively attempting to exploit a now-patched security flaw in Veeam Backup & Replication to deploy Akira and Fog ransomware.Threat actors are actively attempting to exploit a now-patched security flaw in Veeam Backup & Replication to deploy Akira and Fog ransomware.Threat actors are actively attempting to exploit a now-patched security flaw in Veeam Backup & Replication to deploy Akira and Fog ransomware.Threat actors are actively attempting to exploit a now-patched security flaw in Veeam Backup & Replication to deploy Akira and Fog ransomware.Threat actors are actively attempting to exploit a now-patched security flaw in Veeam Backup & Replication to deploy Akira and Fog ransomware.Threat actors are actively attempting to exploit a now-patched security flaw in Veeam Backup & Replication to deploy Akira and Fog ransomware.Threat actors are actively attempting to exploit a now-patched security flaw in Veeam Backup & Replication to deploy Akira and Fog ransomware.Threat actors are actively attempting to exploit a now-patched security flaw in Veeam Backup & Replication to deploy Akira and Fog ransomware.Threat actors are actively attempting to exploit a now-patched security flaw in Veeam Backup & Replication to deploy Akira and Fog ransomware.Threat actors are actively attempting to exploit a now-patched security flaw in Veeam Backup & Replication to deploy Akira and Fog ransomware.Threat actors are actively attempting to exploit a now-patched security flaw in Veeam Backup & Replication to deploy Akira and Fog ransomware."
  },
  {
    "slug": "oilrig-exploits-windows-kernel-flaw-in-espionage-campaign-targeting-uae-and-gulf",
    "title": "OilRig Exploits Windows Kernel Flaw in Espionage Campaign Targeting UAE and Gulf",
    "category": "Thought Leadership",
    "postedDate": "2025-06-15",
    "imageUrl": "/images/blogs/cyberattac.webp",
    "description": "The Iranian threat actor known as OilRig has been observed exploiting a now-patched privilege escalation flaw impacting the Windows.The Iranian threat actor known as OilRig has been observed exploiting a now-patched privilege escalation flaw impacting the Windows.The Iranian threat actor known as OilRig has been observed exploiting a now-patched privilege escalation flaw impacting the Windows.The Iranian threat actor known as OilRig has been observed exploiting a now-patched privilege escalation flaw impacting the Windows.The Iranian threat actor known as OilRig has been observed exploiting a now-patched privilege escalation flaw impacting the Windows.The Iranian threat actor known as OilRig has been observed exploiting a now-patched privilege escalation flaw impacting the Windows.The Iranian threat actor known as OilRig has been observed exploiting a now-patched privilege escalation flaw impacting the Windows.The Iranian threat actor known as OilRig has been observed exploiting a now-patched privilege escalation flaw impacting the Windows.The Iranian threat actor known as OilRig has been observed exploiting a now-patched privilege escalation flaw impacting the Windows"
  },
  {
    "slug": "supply-chain-attacks-can-exploit-entry-points-in-python-npm-and-open-source-ecosystems",
    "title": "Supply Chain Attacks Can Exploit Entry Points in Python, npm, and Open-Source Ecosystems",
    "category": "Tools & How-To Guides",
    "postedDate": "2025-06-10",
    "imageUrl": "/images/blogs/software-bugs.webp",
    "description": "Cybersecurity researchers have found that entry points could be abused across multiple programming ecosystems like PyPI, npm, Ruby Gems, NuGet.Cybersecurity researchers have found that entry points could be abused across multiple programming ecosystems like PyPI, npm, Ruby Gems, NuGet.Cybersecurity researchers have found that entry points could be abused across multiple programming ecosystems like PyPI, npm, Ruby Gems, NuGet.Cybersecurity researchers have found that entry points could be abused across multiple programming ecosystems like PyPI, npm, Ruby Gems, NuGet.Cybersecurity researchers have found that entry points could be abused across multiple programming ecosystems like PyPI, npm, Ruby Gems, NuGet.Cybersecurity researchers have found that entry points could be abused across multiple programming ecosystems like PyPI, npm, Ruby Gems, NuGet.Cybersecurity researchers have found that entry points could be abused across multiple programming ecosystems like PyPI, npm, Ruby Gems, NuGet.Cybersecurity researchers have found that entry points could be abused across multiple programming ecosystems like PyPI, npm, Ruby Gems, NuGet.Cybersecurity researchers have found that entry points could be abused across multiple programming ecosystems like PyPI, npm, Ruby Gems, NuGet."
  }
];

function toBlog(b: LegacyBlog): Blog {
  return {
    id: b.slug,
    slug: b.slug,
    title: b.title,
    description: b.description,
    imageUrl: b.imageUrl,
    category: b.category,
    postedDate: b.postedDate,
    status: 'PUBLISHED',
    metaTitle: b.title,
    metaDescription: b.description.slice(0, 157),
    metaKeywords: null,
  };
}

export function fallbackBlogList(): Blog[] {
  return LEGACY_BLOGS.map(toBlog);
}

export function fallbackBlog(slug: string): Blog | null {
  const b = LEGACY_BLOGS.find((x) => x.slug.toLowerCase() === slug.toLowerCase());
  return b ? toBlog(b) : null;
}
