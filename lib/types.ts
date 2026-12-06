import type { InstitutionType } from '@/features/protected/dashboard/types';
import type { SiteSectionsContent } from './site-sections';

export interface SiteLink {
  label: string;
  href: string;
  // Alternative labels the navbar cycles through (the first one is `label`); the accessible name stays fixed
  rotatingLabels?: string[];
}

export interface SiteConfig {
  name: string;
  domain: string;
  // Kind of institution this site belongs to; the landing adapts its offer, admission steps and wording to it
  institutionType: InstitutionType;
  tagline: string;
  description: string;
  emails: {
    info: string;
    support: string;
    privacy: string;
  };
  navigation: SiteLink[];
  access: SiteLink[];
  // Main phone, printed on the back of the ID cards
  phone: string;
  // WhatsApp chat opened by the floating button; number is digits only with country code
  whatsapp: {
    number: string;
    message: string;
  };
  office: {
    address: string;
    city: string;
    latitude: number;
    longitude: number;
    mapsUrl: string;
  };
  legal: SiteLink[];
  // Brand of the institution this deployment serves (Configuración › Sitio web). Absent: the platform's own brand
  brand?: SiteBrand;
}

// What an institution's saved site adds on top of the platform defaults
export interface SiteBrand {
  // https URL of the square logo, usually on Cloudinary; empty keeps public/logo.png
  logoUrl: string;
  // Path of the uploaded cover (relayed from lt-edu-api's storage); empty shows the brand colors and the logo
  heroUrl: string;
  // #rrggbb; empty keeps the platform palette
  primaryColor: string;
  accentColor: string;
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    highlights: Array<{ title: string; text: string }>;
  };
  // Blocks of the home page below the cover: the saved ones, or the suggested ones of the kind
  sections: SiteSectionsContent;
  // From the academic structure: active levels with their grades, and the forms of attention offered
  levels: Array<{ name: string; description: string; grades: string[] }>;
  attentionModes: string[];
}
