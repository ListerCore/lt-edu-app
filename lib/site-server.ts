import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { publicSiteRpc } from './api/grpc/institution';
import { siteHeroPath } from './brand';
import { siteConfig } from './site';
import { siteInstitution } from './site-institution';
import type { SiteConfig } from './types';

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
  return {
    ...siteConfig,
    // The platform's home sections (#modules, #roles…) present ListerCore itself: an institution's home has the cover
    // and its contact band only, so its menu links to the pages it does have
    navigation: siteConfig.navigation.filter(({ href }) => !href.includes('#')),
    domain: siteHost() ?? siteConfig.domain,
    name: pick(s.displayName, siteConfig.name),
    tagline: pick(s.tagline, siteConfig.tagline),
    description: pick(s.description, siteConfig.description),
    phone: pick(s.phone, siteConfig.phone),
    emails: {
      info: pick(s.emailInfo, siteConfig.emails.info),
      support: pick(s.emailSupport, siteConfig.emails.support),
      privacy: pick(s.emailPrivacy, siteConfig.emails.privacy),
    },
    whatsapp: {
      number: pick(s.whatsappNumber, siteConfig.whatsapp.number),
      message: pick(s.whatsappMessage, `Hola, quisiera más información sobre ${pick(s.displayName, result.data.institutionName)}.`),
    },
    office: {
      ...siteConfig.office,
      address: pick(s.address, siteConfig.office.address),
      city: pick(s.city, siteConfig.office.city),
      mapsUrl: pick(s.mapsUrl, siteConfig.office.mapsUrl),
    },
    brand: {
      logoUrl: s.logoUrl,
      // The cover lives in lt-edu-api's storage; the site relays it (app/api/files/sites)
      heroUrl: s.heroImage ? siteHeroPath(institution, s.heroImage) : '',
      primaryColor: s.primaryColor,
      accentColor: s.accentColor,
      hero: { badge: s.heroBadge, title: s.heroTitle, subtitle: s.heroSubtitle, highlights: s.highlights.map(({ title, text }) => ({ title, text })) },
    },
  };
};

export const getSite = (): Promise<SiteConfig> => fetchSite(siteInstitution());
