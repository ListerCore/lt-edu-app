import type { InstitutionType } from '@/features/protected/dashboard/types';
import type { SitePopupStyleChoice } from './site-popup';
import type { SiteGradientMarks } from './gradient-text';
import type { SiteAboutPage, SiteHeaderStyle } from './site-about';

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
    // Up to four; the full-screen cover shows the first three, the split one draws each as a card with its icon
    highlights: SiteHighlight[];
  } & SiteHeroContent;
  // Blocks of the home page below the cover: the saved ones, or the suggested ones of the kind
  sections: SiteSectionsContent;
  // Look chosen by the platform: style, order of the blocks and the variant of each one (defaults filled in)
  design: SiteDesignChoice;
  // From the academic structure: active levels with their grades, and the forms of attention offered
  levels: Array<{ name: string; description: string; grades: string[] }>;
  attentionModes: string[];
}

// A short fact of the cover; icon is one of the benefit icons (BENEFIT_ICONS) or empty
export interface SiteHighlight {
  title: string;
  text: string;
  icon: string;
}

// ---------- cover (hero) of an institution's site ----------

// Layouts of the cover, picked by the platform (design.variants.hero): the full-screen photo, or split with media
export type SiteHeroVariant = 'cover' | 'split_showcase';

export type SiteHeroCtaIcon = 'send' | 'log-in' | 'pen' | 'calendar' | 'phone' | 'graduation' | 'arrow-right' | 'sparkles' | 'message';
export type SiteHeroPromoIcon = 'tag' | 'flame' | 'sparkles' | 'award' | 'percent' | 'clock';
export type SiteHeroPromoTone = 'warm' | 'brand' | 'accent';
export type SiteHeroPromoNoteStyle = 'pill' | 'text';
export type SiteHeroAlign = 'left' | 'center';
export type SiteHeroTitleGradient = 'asterisks' | 'full';
export type SiteHeroHighlightStyle = 'soft' | 'solid';
export type SiteHeroTitleSize = 'compact' | 'default' | 'large' | 'display';
export type SiteHeroSubtitleSize = 'sm' | 'md' | 'lg';
export type SiteHeroFontStyle = 'modern' | 'editorial' | 'geometric' | 'humanist' | 'tech';
export type SiteHeroCtaSize = 'sm' | 'md' | 'lg';
export type SiteHeroMediaPosition = 'right' | 'left' | 'bottom' | 'top';
export type SiteHeroFrameStyle = 'none' | 'subtle' | 'card' | 'media_only';
export type SiteHeroBlockSize = 'sm' | 'md' | 'lg';
export type SiteHeroContentBlockKey = 'badge' | 'title' | 'subtitle' | 'lines' | 'promo' | 'highlights' | 'ctas';
export type SiteHeroMediaAlign = 'start' | 'title' | 'center' | 'end' | `offset:${number}px`;
export type SiteHeroSecondaryKind = 'whatsapp' | 'custom';
export type SiteHeroSecondaryStyle = 'whatsapp' | 'outline' | 'soft';
export type SiteHeroMediaControlsMode = 'dock' | 'overlay' | 'minimal';
export type SiteHeroLogoPosition = 'top_right' | 'top_left' | 'none';
export type SiteHeroMediaRadius = 'none' | 'sm' | 'md' | 'lg' | 'xl' | `${number}px`;
export type SiteBackgroundStyle = 'grid' | 'none' | 'glow' | 'dots' | 'mesh';

// Promotional band of the split cover; hidden while disabled or without a value
export interface SiteHeroPromo {
  enabled: boolean;
  label: string;
  oldValue: string;
  value: string;
  note: string;
  icon: SiteHeroPromoIcon | '';
  tone: SiteHeroPromoTone;
  noteStyle: SiteHeroPromoNoteStyle;
}

// Main button of the split cover; empty label and href take the defaults of the institution's kind
export interface SiteHeroCta {
  label: string;
  href: string;
  icon: string;
}

// An image, direct https video, or YouTube embed of the split cover's media panel
export interface SiteHeroSlide {
  kind: 'image' | 'video' | 'youtube';
  url: string;
  alt: string;
  posterUrl: string;
  caption: string;
}

export interface SiteHeroLayout {
  align: SiteHeroAlign;
  titleGradient: SiteHeroTitleGradient;
  hideBadge: boolean;
  hideSubtitle: boolean;
  hideHighlights: boolean;
  highlightStyle: SiteHeroHighlightStyle;
  hidePrimaryCta: boolean;
  titleSize: SiteHeroTitleSize;
  subtitleSize: SiteHeroSubtitleSize;
  fontStyle: SiteHeroFontStyle;
  ctaSize: SiteHeroCtaSize;
  mediaPosition: SiteHeroMediaPosition;
  frameStyle: SiteHeroFrameStyle;
  sectionSize: SiteHeroBlockSize;
  mediaSize: SiteHeroBlockSize;
  contentOrder: SiteHeroContentBlockKey[];
  mediaAlign: SiteHeroMediaAlign;
}

export interface SiteHeroLine {
  enabled: boolean;
  icon: string;
  text: string;
}

export interface SiteHeroSecondaryCta {
  hide: boolean;
  kind: SiteHeroSecondaryKind;
  label: string;
  href: string;
  icon: string;
  style: SiteHeroSecondaryStyle;
}

export interface SiteHeroMediaConfig {
  controlsMode: SiteHeroMediaControlsMode;
  logoPosition: SiteHeroLogoPosition;
  hideCounter: boolean;
  hideCenterPlay: boolean;
  disableAutoplay: boolean;
  radius: SiteHeroMediaRadius;
}

// Optional content of the split cover (Configuración › Sitio web › Portada). All of it may stay empty: the cover then
// builds itself from the cover texts, the highlights, the cover image and the logo
export interface SiteHeroContent {
  promo: SiteHeroPromo;
  primaryCta: SiteHeroCta;
  slides: SiteHeroSlide[];
  layout: SiteHeroLayout;
  featureLine: SiteHeroLine;
  trustLine: SiteHeroLine;
  secondaryCta: SiteHeroSecondaryCta;
  media: SiteHeroMediaConfig;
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
  // Optional https image of the card (platform, benefits, modalities and enrollment steps); empty shows none
  imageUrl?: string;
}

export interface SiteSectionContent {
  enabled: boolean;
  // Small label above the title
  kicker: string;
  // Words between *asterisks* are highlighted with the brand gradient
  title: string;
  subtitle: string;
  items: SiteSectionItem[];
  // Optional https image below the heading
  imageUrl?: string;
}

// Visual editor of a home block (lib/site-section-styles.ts): every field empty follows the site style
export interface SiteSectionResponsiveStyle {
  // auto ('') | 1..4 (mobile up to 2, tablet up to 3)
  columns: string;
  align: string;
  media: string;
  padding: string;
}

export interface SiteSectionStyle {
  align: string;
  width: string;
  padding: string;
  gap: string;
  mediaMode: string;
  mediaPosition: string;
  iconStyle: string;
  iconShape: string;
  iconSize: string;
  imageAspect: string;
  imageFit: string;
  imageRadius: string;
  titleSize: string;
  titleWeight: string;
  subtitleSize: string;
  bodySize: string;
  background: string;
  backgroundColor: string;
  cardBackground: string;
  cardBackgroundColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  cardRadius: string;
  border: string;
  shadow: string;
  desktop: SiteSectionResponsiveStyle;
  tablet: SiteSectionResponsiveStyle;
  mobile: SiteSectionResponsiveStyle;
}

export type SiteSectionStyles = Partial<Record<SiteSectionKey, SiteSectionStyle>>;

export type SiteSectionsContent = Record<SiteSectionKey, SiteSectionContent>;

export type AttentionMode = 'in_person' | 'blended' | 'distance';

export type SiteStyle = 'modern' | 'institutional' | 'minimal' | 'vivid';
export type SiteSectionRadius = '' | 'none' | 'sm' | 'md' | 'lg' | 'xl' | `${number}px`;

// Sample screens the platform block draws
export type PlatformScreen = 'class' | 'assignments' | 'grades' | 'attendance';

// Blocks whose order the design sets (the closing call to action always goes last)
export type SiteOrderedKey = Exclude<SiteSectionKey, 'cta'>;

// What design.variants sets a layout for: the cover, backdrop, and every block below it
export type SiteVariantKey = 'hero' | 'background' | SiteSectionKey;

// ---------- announcement bar (web configuration engine, module 1) ----------

export type SiteAnnouncementKind = 'static' | 'cta' | 'countdown' | 'coupon' | 'carousel' | 'marquee' | 'progress' | 'status' | 'floating_bottom';
export type SiteAnnouncementSource = 'manual' | 'institution.identity' | 'academic.levels' | 'academic.attention_modes' | 'section.enrollment' | 'section.hero_promo' | 'contact.whatsapp' | 'news.latest';
export type SiteAnnouncementIcon = 'megaphone' | 'sparkles' | 'bell' | 'clock' | 'tag' | 'info' | 'check' | 'alert' | 'flame' | 'calendar' | 'graduation' | 'shield';
export type SiteAnnouncementCtaStyle = 'link' | 'pill' | 'outline';
export type SiteAnnouncementSurface = 'brand' | 'solid' | 'gradient' | 'semantic';
export type SiteAnnouncementTone = 'info' | 'success' | 'warning' | 'danger';
export type SiteAnnouncementAlignment = 'center' | 'split';
export type SiteAnnouncementTheme = 'adaptive' | 'high_contrast';
export type SiteAnnouncementPosition = 'above_header' | 'below_header' | 'bottom';
export type SiteAnnouncementScroll = 'static' | 'sticky';
export type SiteAnnouncementDismissDuration = 'session' | '24h' | '7d' | 'permanent';
export type SiteAnnouncementStatus = 'active' | 'inactive' | 'scheduled';
export type SiteAnnouncementDevice = 'all' | 'mobile' | 'desktop';
export type SiteAnnouncementAudience = 'all' | 'anonymous' | 'authenticated';

export interface SiteAnnouncementCta {
  label: string;
  href: string;
  openInNewTab: boolean;
  style: SiteAnnouncementCtaStyle;
}

export interface SiteAnnouncementProgress {
  current: number;
  target: number;
  unit: string;
}

export interface SiteAnnouncementSlide {
  source: SiteAnnouncementSource;
  text: string;
  mobileText: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface SiteAnnouncementItem {
  id: string;
  kind: SiteAnnouncementKind;
  source: SiteAnnouncementSource;
  badge: string;
  icon: SiteAnnouncementIcon | '';
  text: string;
  mobileText: string;
  cta: SiteAnnouncementCta;
  couponCode: string;
  expiredText: string;
  progress: SiteAnnouncementProgress;
  slides: SiteAnnouncementSlide[];
  surface: SiteAnnouncementSurface;
  semanticTone: SiteAnnouncementTone;
  bgColor: string;
  textColor: string;
  alignment: SiteAnnouncementAlignment;
  themeMode: SiteAnnouncementTheme;
  position: SiteAnnouncementPosition;
  scrollBehavior: SiteAnnouncementScroll;
  dismissible: boolean;
  dismissDuration: SiteAnnouncementDismissDuration;
  rotationSeconds: number;
  status: SiteAnnouncementStatus;
  priority: number;
  startAt: string;
  endAt: string;
  timezone: string;
  includePaths: string[];
  excludePaths: string[];
  device: SiteAnnouncementDevice;
  audience: SiteAnnouncementAudience;
  utmCampaign: string;
  allowOnProtected: boolean;
}

export interface SiteAnnouncementBar {
  enabled: boolean;
  items: SiteAnnouncementItem[];
}

export interface PublicNewsHeadline {
  title: string;
  slug: string;
}

export type SiteCustomizationLevel = 'basic' | 'intermediate' | 'advanced';

export interface SiteColorTokens {
  secondary?: string;
  background?: string;
  surface?: string;
  textPrimary?: string;
  textSecondary?: string;
  border?: string;
  success?: string;
  warning?: string;
  error?: string;
  // Hero title and subtitle in both schemes; undefined: the brand color, tuned for contrast
  heroText?: string;
}

export interface SiteTypographyTokens {
  fontFamily?: string;
  headingScale?: string;
  bodyScale?: string;
  headingWeight?: string;
  lineHeight?: string;
  letterSpacing?: string;
  textAlign?: string;
}

export interface SiteSpacingTokens {
  paddingScale?: string;
  marginScale?: string;
  gapScale?: string;
  sectionSpacing?: string;
  containerWidth?: string;
  containerPadding?: string;
}

export interface SiteSurfaceTokens {
  shadow?: string;
  gridDensity?: string;
  zIndexStrategy?: string;
  transitionStyle?: string;
  animationDuration?: string;
}

export interface SiteDesignTokens {
  colors?: SiteColorTokens;
  typography?: SiteTypographyTokens;
  spacing?: SiteSpacingTokens;
  surface?: SiteSurfaceTokens;
}

// The design with every default filled in: what the home page renders
export interface SiteDesignChoice {
  style: SiteStyle;
  sectionRadius: SiteSectionRadius;
  order: SiteOrderedKey[];
  variants: Record<SiteVariantKey, string>;
  announcementBar: SiteAnnouncementBar;
  // Only the blocks the platform restyled; the rest follow the style
  sectionStyles: SiteSectionStyles;
  // Look of the home pop-up (Anuncios); undefined while never configured, so the modal keeps its original look
  popup?: SitePopupStyleChoice;
  // Panel complexity (basic | intermediate | advanced); undefined/empty reads as advanced
  customizationLevel?: SiteCustomizationLevel;
  // Global design tokens of the public site; undefined when never configured
  tokens?: SiteDesignTokens;
  // "Nosotros" page (/about); undefined while never configured: the page does not exist
  about?: SiteAboutPage;
  // Header menu order/visibility and button colors; undefined while never configured: the header looks as before
  header?: SiteHeaderStyle;
  // Site-wide look of the $$gradient$$ marks; undefined while never configured: gold letters
  gradientMarks?: SiteGradientMarks;
}
