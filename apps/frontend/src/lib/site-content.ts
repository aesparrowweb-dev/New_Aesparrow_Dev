import { env } from './env';
import type { Paginated } from './blog';

export interface HomeServiceCard {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  glitchImgUrl?: string | null;
}

export interface ProjectStat {
  id: string;
  label: string;
  value: number;
  suffix: string | null;
  icon: string | null;
}

export interface WhyChooseItem {
  id: string;
  title: string;
  description: string;
  iconClass: string;
}

export interface AboutSection {
  id: string;
  heading: string;
  description: string[];
  imageUrl: string | null;
}

const REVALIDATE = 120;

async function getList<T>(path: string): Promise<T[]> {
  try {
    const res = await fetch(`${env.serverApiUrl}${path}`, {
      next: { revalidate: REVALIDATE },
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return [];
    const json = (await res.json()) as Paginated<T>;
    return json.data ?? [];
  } catch {
    return [];
  }
}

export interface Offering {
  id: string;
  title: string;
  description: string;
  icon: string | null;
}

export interface Testimonial {
  id: string;
  name: string;
  designation: string | null;
  company: string | null;
  imageUrl: string | null;
  quote: string;
  rating: number | null;
}

export interface Client {
  id: string;
  name: string;
  logoUrl: string | null;
  websiteUrl: string | null;
}

export interface Certification {
  id: string;
  title: string;
  description: string;
  issuer: string | null;
  imageUrl: string | null;
}

export interface VaptServiceCard {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  imageAltText: string | null;
}

export const getVaptServices = () => getList<VaptServiceCard>('/home/vapt-services?pageSize=16');
export const getHomeServices = () => getList<HomeServiceCard>('/home/services?pageSize=12');
export const getProjectStats = () => getList<ProjectStat>('/home/stats?pageSize=8');
export const getWhyChoose = () => getList<WhyChooseItem>('/about/why-choose?pageSize=12');
export const getAboutSections = () => getList<AboutSection>('/about/sections?pageSize=12');
export const getOfferings = () => getList<Offering>('/home/offerings?pageSize=12');
export const getTestimonials = () => getList<Testimonial>('/testimonials?pageSize=12');
export const getClients = () => getList<Client>('/clients?pageSize=24');
export const getCertifications = () => getList<Certification>('/certifications?pageSize=24');

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string | null;
  imageUrl: string | null;
  linkedinUrl: string | null;
}
export const getTeam = () => getList<TeamMember>('/team?pageSize=24');
