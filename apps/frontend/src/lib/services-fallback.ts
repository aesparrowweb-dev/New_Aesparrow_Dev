// AUTO-GENERATED from the legacy site\u2019s serviceData.json.
// Static fallback so navigation and the services page render even if the API is down.

export interface FallbackSubService { slug: string; title: string }
export interface FallbackService {
  slug: string;
  title: string;
  fullTitle: string;
  mainBannerUrl: string | null;
  desc1: string | null;
  subs: FallbackSubService[];
}

export const FALLBACK_SERVICES_TREE: FallbackService[] = [
  {
    "slug": "cybersecurity-consulting-services",
    "title": "Cybersecurity Consulting Services",
    "fullTitle": "Cybersecurity Consulting Services",
    "mainBannerUrl": "/images/services/cybersecurity-consulting.webp",
    "desc1": "At AESPARROW CONSULTING PVT LTD., we provide comprehensive Cybersecurity Consulting services designed to strengthen your organization’s security posture. Our team of experienced cybersecurity professionals works closely with your team to assess, plan, and implement tailored solutions that address your unique security needs. We focus on proactive measures, compliance, and strategic guidance to safeguard your organization from cyber threats, ensuring that your systems, data, and infrastructure are protected against evolving risks.",
    "subs": [
      {
        "slug": "risk-assessment",
        "title": "Risk Assessment"
      },
      {
        "slug": "policy-development",
        "title": "Policy Development"
      },
      {
        "slug": "security-architecture-review",
        "title": "Security Architecture Review"
      },
      {
        "slug": "vciso-services",
        "title": "vCISO (Virtual CISO) Services"
      }
    ]
  },
  {
    "slug": "vapt-services",
    "title": "VAPT Services",
    "fullTitle": "VAPT Services (Vulnerability Assessment & Penetration Testing)",
    "mainBannerUrl": "/images/services/vapt.jpg",
    "desc1": "AESPARROW’s VAPT Services combine both vulnerability assessments and penetration testing to provide a comprehensive analysis of your organization’s digital security. Our team of experts uses a variety of tools, techniques, and methodologies to identify and exploit vulnerabilities in systems, applications, and networks, providing actionable insights to safeguard your infrastructure against cyber threats.",
    "subs": [
      {
        "slug": "web-application-testing",
        "title": "Web Application Testing"
      },
      {
        "slug": "mobile-application-testing",
        "title": "Mobile Application Testing (Android/iOS)"
      },
      {
        "slug": "api-security-testing",
        "title": "API Security Testing"
      },
      {
        "slug": "Network-and-Server-VAPT",
        "title": "Network & Server VAPT (Internal & External)"
      },
      {
        "slug": "cloud-security-testing",
        "title": "Cloud Security Testing"
      }
    ]
  },
  {
    "slug": "governance-risk-and-compliance",
    "title": "GRC Services",
    "fullTitle": "GRC Services (Governance, Risk, and Compliance)",
    "mainBannerUrl": "/images/services/grc.webp",
    "desc1": "AESPARROW CONSULTING PVT LTD. provides comprehensive Governance, Risk, and Compliance (GRC) services that empower your organization to mitigate risks, ensure regulatory compliance, and establish effective security governance. With an ever-evolving regulatory environment and increasing cybersecurity threats, having a well-structured GRC framework is essential for maintaining resilience and protecting sensitive data.",
    "subs": [
      {
        "slug": "governance-and-security-policy-design",
        "title": "Governance & Security Policy Design"
      },
      {
        "slug": "compliance-audits",
        "title": "Compliance Audits"
      },
      {
        "slug": "internal-audit-services",
        "title": "Internal Audit Services"
      },
      {
        "slug": "cyber-resilience-drills",
        "title": "Cyber Resilience Drills"
      }
    ]
  },
  {
    "slug": "other-services",
    "title": "Other Services",
    "fullTitle": "Other Services",
    "mainBannerUrl": "/images/services/other.jpg",
    "desc1": "At AESPARROW CONSULTING PVT LTD., we offer a wide range of specialized cybersecurity services that complement our core offerings. These services are designed to further enhance your organization's security posture, ensuring that every layer of your infrastructure is fortified against emerging threats. From source code analysis to proactive attack simulations, AESPARROW provides the expertise and solutions necessary to secure your digital environment comprehensively.",
    "subs": [
      {
        "slug": "source-code-review",
        "title": "Source Code Review"
      },
      {
        "slug": "devsecops-integration",
        "title": "DevSecOps Integration"
      },
      {
        "slug": "security-awarness-training",
        "title": "Security Awareness Training"
      },
      {
        "slug": "red-teaming",
        "title": "Red Teaming"
      }
    ]
  }
];
