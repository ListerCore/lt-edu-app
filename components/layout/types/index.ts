import type { ReactNode } from 'react';
import type { PublicNewsHeadline, SiteAnnouncementItem, SiteLink, SocialLink } from '@/lib/types';
import type { ResolvedAnnouncementContent } from '@/lib/announcement-bar';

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

export interface AnnouncementBarViewProps {
  item: SiteAnnouncementItem;
  content: ResolvedAnnouncementContent;
  brandPrimary?: string;
  brandAccent?: string;
  isDark?: boolean;
  isMobile?: boolean;
  nowMs: number;
  countdownTargetMs: number | null;
  expired?: boolean;
  onDismiss?: () => void;
  preview?: boolean;
}

export interface PublicAnnouncementShellProps {
  institutionSlug: string;
  latestNews: PublicNewsHeadline | null;
  navbar: ReactNode;
  children: ReactNode;
}
