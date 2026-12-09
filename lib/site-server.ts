import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { publicSiteRpc } from './api/grpc/institution';
import { siteHeroPath, siteMediaPath, siteVideoPath } from './brand';
import { siteConfig } from './site';
import { siteInstitution } from './site-institution';
import { institutionTypeOf, resolveHighlights, resolveSectionImages, resolveSiteDesign, resolveSiteHero, resolveSiteSections, structureLabel } from './site-sections';
import { socialLinksOf } from './social-networks';
import type { InstitutionType } from '@/features/protected/dashboard/types';
import type { SiteConfig, SiteDesignChoice, SiteOrderedKey, SiteSectionsContent } from './types';

// Cache tag of the public site: Configuración › Sitio web refreshes it on save (updateTag)
export const SITE_TAG = 'site';

const pick = (value: string | undefined, fallback: string): string => value?.trim() || fallback;

// Host of the deployment's public URL (APP__SITE_URL), printed on the ID cards as the institution's website
const siteHost = (): string | null => {
  try {
    return process.env.APP__SITE_URL ? new URL(process.env.APP__SITE_URL).host : null;
  } catch {
    return null;
  }
};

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
  return design.order.flatMap((key) => (links[key] ? [links[key]] : []));
};

// The site this deployment shows: the platform defaults (lib/site.ts) with the saved site of the institution it serves
// (APP__SITE__INSTITUTION) on top. An institution that never saved its site, or an API that does not answer, leaves
// the platform defaults, so a deployment without a site looks exactly as before. Cached for minutes; a failure only
// for half a minute, so an outage (or a build without the API) heals by itself
const fetchSite = async (institution: string): Promise<SiteConfig> => {
  'use cache';
  cacheTag(SITE_TAG);
  const result = await publicSiteRpc(institution);
  if (!result.ok) {
    // Short, but still prerenderable: the "seconds" preset (expire under 5 minutes) is left out of prerenders, which
    // breaks the root layout when the build has no API (Docker). Pages built without it pick the site up ~30 s after
    // the server starts answering
    cacheLife({ stale: 30, revalidate: 30, expire: 300 });
    if (result.error.code !== 'not_found') console.warn('[site] lt-edu-api unavailable:', result.error.code);
    return siteConfig;
  }
  cacheLife('minutes');
  const s = result.data.site;
  // updatedAt is empty until dirección saves the site: nothing to apply
  if (!s?.updatedAt) return siteConfig;
  const institutionType = institutionTypeOf(result.data.institutionKind);
  const sections = resolveSectionImages(resolveSiteSections(s.sections, institutionType), (file) => siteMediaPath(institution, file));
  const design = resolveSiteDesign(s.design);
  const levels = result.data.levels.map(({ name, description, grades }) => ({ name, description, grades }));
  const attentionModes = result.data.attentionModes;
  // The institution's own name: never the platform's (H-02), even before dirección writes a display name
  const name = pick(s.displayName, pick(result.data.institutionName, siteConfig.name));
  return {
    ...siteConfig,
    institutionType,
    // The platform's home sections (#modules, #roles…) present ListerCore itself: an institution's menu links to the
    // blocks its own home shows, then to the pages it has
    navigation: [...institutionNavigation(sections, design, institutionType, levels.length > 0, attentionModes.length > 0), ...siteConfig.navigation.filter(({ href }) => !href.includes('#'))],
    domain: siteHost() ?? siteConfig.domain,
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
      // The cover lives in lt-edu-api's storage; the site relays it (app/api/files/sites)
      heroUrl: s.heroImage ? siteHeroPath(institution, s.heroImage) : '',
      heroVideoUrl: s.heroVideo ? siteVideoPath(institution, s.heroVideo) : '',
      social: socialLinksOf(s),
      primaryColor: s.primaryColor,
      accentColor: s.accentColor,
      hero: { badge: s.heroBadge, title: s.heroTitle, subtitle: s.heroSubtitle, highlights: resolveHighlights(s.highlights), ...resolveSiteHero(s.hero) },
      sections,
      design,
      levels,
      attentionModes,
    },
  };
};

export const getSite = (): Promise<SiteConfig> => fetchSite(siteInstitution());
