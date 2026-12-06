'use server';

import { updateTag } from 'next/cache';
import { runRpc } from '@/features/protected/academic/lib/run-rpc';
import { institutionRpc } from '@/lib/api/grpc/institution';
import { SITE_TAG } from '@/lib/site-server';
import type { AcademicResult, Site, SiteValues } from '../types';

// Saves the public site and brand (InstitutionService.SaveSite; the API keeps the stored cover, heroImage is ignored); on success the cached site is refreshed at once, so
// the next page shows the new name, logo and colors
export const saveSiteAction = async (slug: string, v: SiteValues): Promise<AcademicResult<Site>> => {
  const result = await runRpc(
    slug,
    (token) => institutionRpc.saveSite({ institutionSlug: slug, site: { ...v, highlights: v.highlights.filter((h) => h.title.trim() || h.text.trim()), sections: { ...v.sections, saved: true }, heroImage: '', updatedByName: '', updatedAt: '' } }, { token }),
    (d) => d.site,
    'Sitio web guardado.',
  );
  if (result.ok) updateTag(SITE_TAG);
  return result;
};
