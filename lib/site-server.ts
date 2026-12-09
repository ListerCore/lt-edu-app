import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { publicSiteRpc } from './api/grpc/institution';
import { siteHeroPath, siteVideoPath } from './brand';
import { siteConfig } from './site';
import { institutionSiteConfig, type InstitutionSiteContext } from './site-config';
import { siteInstitution } from './site-institution';
import { institutionTypeOf } from './site-sections';
import type { SiteConfig } from './types';

// Cache tag of the public site: Configuración › Sitio web refreshes it on save (updateTag)
export const SITE_TAG = 'site';

// Host of the deployment's public URL (APP__SITE_URL), printed on the ID cards as the institution's website
const siteHost = (): string | null => {
  try {
    return process.env.APP__SITE_URL ? new URL(process.env.APP__SITE_URL).host : null;
  } catch {
    return null;
  }
};

// The published site of an institution plus the facts the panel's live preview needs to rebuild it from an unsaved
// form. context is null only when lt-edu-api does not answer
export interface SiteState {
  config: SiteConfig;
  context: InstitutionSiteContext | null;
}

// The site an institution shows: the platform defaults (lib/site.ts) with its saved site on top
// (lib/site-config.ts). An institution that never saved its site, or an API that does not answer, leaves the platform
// defaults, so a deployment without a site looks exactly as before. Cached for minutes; a failure only for half a
// minute, so an outage (or a build without the API) heals by itself
const fetchSiteState = async (institution: string): Promise<SiteState> => {
  'use cache';
  cacheTag(SITE_TAG);
  const result = await publicSiteRpc(institution);
  if (!result.ok) {
    // Short, but still prerenderable: the "seconds" preset (expire under 5 minutes) is left out of prerenders, which
    // breaks the root layout when the build has no API (Docker). Pages built without it pick the site up ~30 s after
    // the server starts answering
    cacheLife({ stale: 30, revalidate: 30, expire: 300 });
    if (result.error.code !== 'not_found') console.warn('[site] lt-edu-api unavailable:', result.error.code);
    return { config: siteConfig, context: null };
  }
  cacheLife('minutes');
  const s = result.data.site;
  const context: InstitutionSiteContext = {
    institution,
    institutionName: result.data.institutionName,
    institutionType: institutionTypeOf(result.data.institutionKind),
    // The cover lives in lt-edu-api's storage; the site relays it (app/api/files/sites)
    heroUrl: s?.heroImage ? siteHeroPath(institution, s.heroImage) : '',
    heroVideoUrl: s?.heroVideo ? siteVideoPath(institution, s.heroVideo) : '',
    levels: result.data.levels.map(({ name, description, grades }) => ({ name, description, grades })),
    attentionModes: result.data.attentionModes,
    domain: siteHost() ?? siteConfig.domain,
  };
  // updatedAt is empty until dirección saves the site: nothing to apply
  if (!s?.updatedAt) return { config: siteConfig, context };
  return { config: institutionSiteConfig(s, context), context };
};

export const getSite = async (): Promise<SiteConfig> => (await fetchSiteState(siteInstitution())).config;

// Published site of any institution by slug, for the panel's live preview (an admin may edit another institution
// than the one this deployment serves)
export const getSiteState = (institution: string): Promise<SiteState> => fetchSiteState(institution);
