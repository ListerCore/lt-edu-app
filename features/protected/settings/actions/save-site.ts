'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { runRpc } from '@/features/protected/academic/lib/run-rpc';
import { institutionRpc } from '@/lib/api/grpc/institution';
import { SITE_TAG } from '@/lib/site-server';
import type { SiteSectionContent, SiteSectionItem, SiteSectionsContent } from '@/lib/types';
import type { AcademicResult, Site, SiteValues } from '../types';

// Optional images travel as empty strings (the generated client writes every set string)
type Sent = Omit<SiteSectionContent, 'imageUrl' | 'items'> & { imageUrl: string; items: Array<SiteSectionItem & { imageUrl: string }> };
const withImages = (s: SiteSectionContent): Sent => ({ ...s, imageUrl: (s.imageUrl ?? '').trim(), items: s.items.map((it) => ({ ...it, imageUrl: (it.imageUrl ?? '').trim() })) });
const sectionsOf = (v: SiteSectionsContent): Record<keyof SiteSectionsContent, Sent> => ({
  platform: withImages(v.platform),
  benefits: withImages(v.benefits),
  modalities: withImages(v.modalities),
  structure: withImages(v.structure),
  enrollment: withImages(v.enrollment),
  faq: withImages(v.faq),
  cta: withImages(v.cta),
});

// Saves the public site and brand (InstitutionService.SaveSite; the API keeps the stored cover, heroImage and heroVideo are ignored,
// and the design unless canDesign: left out, it stays as stored); on success the cached site is refreshed at once, so
// the next page shows the new name, logo and colors
export const saveSiteAction = async (slug: string, v: SiteValues, canDesign: boolean): Promise<AcademicResult<Site>> => {
  const result = await runRpc(
    slug,
    (token) => institutionRpc.saveSite({ institutionSlug: slug, site: { ...v, highlights: v.highlights.filter((h) => h.title.trim() || h.text.trim()), hero: { ...v.hero, slides: v.hero.slides.filter((sl) => sl.url.trim() || sl.alt.trim() || sl.posterUrl.trim() || sl.caption.trim()) }, sections: { ...sectionsOf(v.sections), saved: true }, design: canDesign ? v.design : undefined, heroImage: '', heroVideo: '', updatedByName: '', updatedAt: '' } }, { token }),
    (d) => d.site,
    'Sitio web guardado.',
  );
  if (result.ok) {
    updateTag(SITE_TAG);
    revalidatePath('/', 'layout');
  }
  return result;
};
