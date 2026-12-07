import type { SiteLink, SocialLink } from '@/lib/types';

export interface BrandMarkProps {
  className?: string;
}

export interface BrandWatermarkProps {
  className?: string;
}

export interface NavLabelProps {
  link: SiteLink;
}

export interface WhatsAppButtonProps {
  number: string;
  message: string;
  // Green circle with a white icon (vivid style) instead of the plain one
  vivid?: boolean;
}

export interface SocialLinksProps {
  id?: string;
  links: SocialLink[];
  className?: string;
}

export interface SocialDockProps {
  links: SocialLink[];
  // Leaves room for the WhatsApp button below
  raised: boolean;
}
