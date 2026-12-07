import type { InstitutionType } from '@/features/protected/dashboard/types';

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
  // Path of the cover video (MP4), played by the vivid style on wide screens; empty without one
  heroVideoUrl: string;
  // Social profiles with a saved link, in the order their buttons show
  social: SocialLink[];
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
  // Look chosen by the platform: style, order of the blocks and the variant of each one (defaults filled in)
  design: SiteDesignChoice;
  // From the academic structure: active levels with their grades, and the forms of attention offered
  levels: Array<{ name: string; description: string; grades: string[] }>;
  attentionModes: string[];
}

// Social networks an institution may link (lib/social-networks.ts); the field of the saved site that holds each address
export type SocialKey = 'facebookUrl' | 'instagramUrl' | 'youtubeUrl' | 'tiktokUrl';

export interface SocialNetwork {
  key: SocialKey;
  label: string;
  // Icon in public/icons, drawn on a dark circle
  icon: string;
  // Domains the address may belong to, subdomains included
  hosts: string[];
  placeholder: string;
}

export interface SocialLink {
  label: string;
  icon: string;
  url: string;
}

// ---------- home page blocks of an institution's site (lib/site-sections.ts) ----------

// platform (what the virtual classroom looks like) only shows in the vivid style
export type SiteSectionKey = 'platform' | 'benefits' | 'modalities' | 'structure' | 'enrollment' | 'faq' | 'cta';

// One entry of a block; what key, title and text mean depends on the block (icon, form of attention, requirement…)
export interface SiteSectionItem {
  key: string;
  title: string;
  text: string;
}

export interface SiteSectionContent {
  enabled: boolean;
  // Small label above the title
  kicker: string;
  // Words between *asterisks* are highlighted with the brand gradient
  title: string;
  subtitle: string;
  items: SiteSectionItem[];
}

export type SiteSectionsContent = Record<SiteSectionKey, SiteSectionContent>;

export type AttentionMode = 'in_person' | 'blended' | 'distance';

export type SiteStyle = 'modern' | 'institutional' | 'minimal' | 'vivid';

// Sample screens the platform block draws
export type PlatformScreen = 'class' | 'assignments' | 'grades' | 'attendance';

// Blocks whose order the design sets (the closing call to action always goes last)
export type SiteOrderedKey = Exclude<SiteSectionKey, 'cta'>;

// The design with every default filled in: what the home page renders
export interface SiteDesignChoice {
  style: SiteStyle;
  order: SiteOrderedKey[];
  variants: Record<SiteSectionKey, string>;
}
