import type { SiteAboutActionTone, SiteAboutSection } from '@/lib/site-about';
import type { SiteConfig } from '@/lib/types';

export type { SiteAboutItem, SiteAboutPage, SiteAboutSection, SiteAboutActionTone } from '@/lib/site-about';

// One link of the in-page bar of /about
export interface AboutSubnavLink {
  id: string;
  label: string;
}

export interface AboutSubnavProps {
  links: AboutSubnavLink[];
  // Optional buttons at the end of the bar (configured, or the first registry and cta buttons)
  actions: Array<{ label: string; href: string; tone: SiteAboutActionTone }>;
}

export interface AboutSectionProps {
  section: SiteAboutSection;
  // Anchor id of the block and its position (01, 02…) among the visible ones
  id: string;
  index: number;
  site: SiteConfig;
  // Background of the block (the section's tone, or the alternating default)
  tone: 'light' | 'alt' | 'dark';
  // Google Maps embed of the campus (schedule block), empty without an address
  mapEmbedUrl: string;
}
