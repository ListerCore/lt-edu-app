import type { InstitutionType } from '@/features/protected/dashboard/types';
import { siteMediaPath } from './brand';
import { orderHeaderLinks, resolveAboutImages, type SiteHeaderNavKey } from './site-about';
import { siteConfig } from './site';
import { isSectionImage, HTTPS_URL, resolveHighlights, resolveSectionImages, resolveSiteDesign, resolveSiteHero, resolveSiteSections, structureLabel } from './site-sections';
import { socialLinksOf } from './social-networks';
import type { SiteConfig, SiteDesignChoice, SiteOrderedKey, SiteSectionsContent, SocialKey } from './types';

// What the institution writes in Configuración › Sitio web: the saved site from lt-edu-api or the unsaved form of the
// panel (live preview). Both carry the same field names
export type InstitutionSiteSource = Record<SocialKey, string> & {
  displayName: string;
  tagline: string;
  description: string;
  logoUrl: string;
  primaryColor: string;
  accentColor: string;
  phone: string;
  whatsappNumber: string;
  whatsappMessage: string;
  emailInfo: string;
  emailSupport: string;
  emailPrivacy: string;
  address: string;
  city: string;
  mapsUrl: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  highlights: Array<{ title: string; text: string; icon?: string }>;
  hero?: Parameters<typeof resolveSiteHero>[0];
  sections?: Parameters<typeof resolveSiteSections>[0];
  design?: Parameters<typeof resolveSiteDesign>[0];
};

// What the site needs besides the form: facts of the institution and the files uploaded apart (cover, video)
export interface InstitutionSiteContext {
  institution: string;
  institutionName: string;
  institutionType: InstitutionType;
  // Paths already relayed by the site (app/api/files/sites); empty without one
  heroUrl: string;
  heroVideoUrl: string;
  levels: Array<{ name: string; description: string; grades: string[] }>;
  attentionModes: string[];
  // Host printed on the ID cards; the platform's when the deployment has no public URL
  domain: string;
}

// An uploaded media name (not a full https address)
const isSectionImageName = (v: string): boolean => isSectionImage(v) && !HTTPS_URL.test(v);

const pick = (value: string | undefined, fallback: string): string => value?.trim() || fallback;

// Menu name of the enrollment block for each kind
const enrollmentNav: Record<InstitutionType, string> = { EBR: 'Matrícula', EBA: 'Matrícula', EBE: 'Matrícula', CEPRE: 'Inscripción', IEST: 'Admisión' };

// Menu links to the blocks of an institution's home that are on and have something to show, in the order the design
// puts them (ids of their sections)
const institutionNavigation = (sections: SiteSectionsContent, design: SiteDesignChoice, type: InstitutionType, hasLevels: boolean, hasModes: boolean): SiteConfig['navigation'] => {
  const links: Partial<Record<SiteOrderedKey, { label: string; href: string }>> = {
    modalities: sections.modalities.enabled && hasModes ? { label: 'Modalidades', href: '/#modalidades' } : undefined,
    structure: sections.structure.enabled && hasLevels ? { label: structureLabel[type].nav, href: '/#estructura' } : undefined,
    enrollment: sections.enrollment.enabled && sections.enrollment.items.length > 0 ? { label: enrollmentNav[type], href: '/#matricula' } : undefined,
    faq: sections.faq.enabled && sections.faq.items.length > 0 ? { label: 'Preguntas', href: '/#preguntas' } : undefined,
  };
  // Home anchors in the order of the blocks, then the "Nosotros" page and the platform's own pages
  const anchors = design.order.flatMap((key) => (links[key] ? [{ key: key as SiteHeaderNavKey, link: links[key] }] : []));
  const about = design.about?.enabled ? [{ key: 'about' as const, link: { label: design.about.navLabel || 'Nosotros', href: '/about' } }] : [];
  const pages = siteConfig.navigation
    .filter(({ href }) => !href.includes('#'))
    .map((link) => ({ key: (link.href === '/news' ? 'news' : 'contact') as SiteHeaderNavKey, link }));
  // The header's own order and hidden links (design.header); without one, the order above stays
  return orderHeaderLinks([...anchors, ...about, ...pages], design.header);
};

// The site an institution shows: the platform defaults (lib/site.ts) with what the institution wrote on top. Shared by
// the public home (lib/site-server.ts) and the panel's live preview, so the preview is the real page, not a copy
export const institutionSiteConfig = (s: InstitutionSiteSource, ctx: InstitutionSiteContext): SiteConfig => {
  const sections = resolveSectionImages(resolveSiteSections(s.sections, ctx.institutionType), (file) => siteMediaPath(ctx.institution, file));
  const resolved = resolveSiteDesign(s.design);
  // Uploaded pictures of the "Nosotros" page are served by the site's relay, like the home blocks'
  const design = resolved.about ? { ...resolved, about: resolveAboutImages(resolved.about, (file) => siteMediaPath(ctx.institution, file), isSectionImageName) } : resolved;
  const hasStructure = ctx.levels.length > 0 || (design.variants.structure === 'architecture' && sections.structure.items.length > 0);
  // The institution's own name: never the platform's (H-02), even before dirección writes a display name
  const name = pick(s.displayName, pick(ctx.institutionName, siteConfig.name));
  return {
    ...siteConfig,
    institutionType: ctx.institutionType,
    // The platform's home sections (#modules, #roles…) present ListerCore itself: an institution's menu links to the
    // blocks its own home shows, then to the pages it has
    navigation: institutionNavigation(sections, design, ctx.institutionType, hasStructure, ctx.attentionModes.length > 0),
    domain: ctx.domain,
    name,
    tagline: pick(s.tagline, siteConfig.tagline),
    description: pick(s.description, siteConfig.description),
    phone: pick(s.phone, siteConfig.phone),
    emails: {
      info: pick(s.emailInfo, siteConfig.emails.info),
      support: pick(s.emailSupport, siteConfig.emails.support),
      privacy: pick(s.emailPrivacy, siteConfig.emails.privacy),
    },
    whatsapp: {
      // Only the institution's own number: without one there is no WhatsApp button (H-01), never the platform's chat
      number: s.whatsappNumber.trim(),
      message: pick(s.whatsappMessage, `Hola, quisiera más información sobre ${name}.`),
    },
    office: {
      ...siteConfig.office,
      address: s.address.trim(),
      city: s.city.trim(),
      mapsUrl: s.mapsUrl.trim(),
    },
    brand: {
      logoUrl: s.logoUrl,
      heroUrl: ctx.heroUrl,
      heroVideoUrl: ctx.heroVideoUrl,
      social: socialLinksOf(s),
      primaryColor: s.primaryColor,
      accentColor: s.accentColor,
      hero: { badge: s.heroBadge, title: s.heroTitle, subtitle: s.heroSubtitle, highlights: resolveHighlights(s.highlights), ...resolveSiteHero(s.hero) },
      sections,
      design,
      levels: ctx.levels,
      attentionModes: ctx.attentionModes,
    },
  };
};
