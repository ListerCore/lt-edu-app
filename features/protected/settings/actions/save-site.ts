'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { runRpc } from '@/features/protected/academic/lib/run-rpc';
import { institutionRpc } from '@/lib/api/grpc/institution';
import { SITE_TAG } from '@/lib/site-server';
import { siteDesignPayloadOf } from '../lib/site-design-payload';
import { siteDraftOf } from '../lib/site-draft';
import type { AcademicResult, Site, SiteValues } from '../types';

// Saves the public site and brand (InstitutionService.SaveSite; the API keeps the stored cover, heroImage and heroVideo are ignored,
// and the design unless canDesign: left out, it stays as stored); on success the cached site is refreshed at once, so
// the next page shows the new name, logo and colors
export const saveSiteAction = async (slug: string, v: SiteValues, canDesign: boolean): Promise<AcademicResult<Site>> => {
  const result = await runRpc(
    slug,
    (token) => institutionRpc.saveSite({ institutionSlug: slug, site: { ...siteDraftOf(v), design: canDesign ? siteDesignPayloadOf(v.design) : undefined, heroImage: '', heroVideo: '', updatedByName: '', updatedAt: '' } }, { token }),
    (d) => d.site,
    'Sitio web guardado.',
  );
  if (result.ok) {
    updateTag(SITE_TAG);
    revalidatePath('/', 'layout');
  }
  return result;
};
