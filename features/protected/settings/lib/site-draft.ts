import type { SiteSectionContent, SiteSectionItem, SiteSectionsContent } from '@/lib/types';
import type { SiteValues } from '../types';

// Optional images travel as empty strings (the generated client writes every set string)
type SentSection = Omit<SiteSectionContent, 'imageUrl' | 'items'> & { imageUrl: string; items: Array<SiteSectionItem & { imageUrl: string }> };

const withImages = (s: SiteSectionContent): SentSection => ({ ...s, imageUrl: (s.imageUrl ?? '').trim(), items: s.items.map((it) => ({ ...it, imageUrl: (it.imageUrl ?? '').trim() })) });

const sectionsOf = (v: SiteSectionsContent): Record<keyof SiteSectionsContent, SentSection> => ({
  platform: withImages(v.platform),
  benefits: withImages(v.benefits),
  modalities: withImages(v.modalities),
  structure: withImages(v.structure),
  enrollment: withImages(v.enrollment),
  faq: withImages(v.faq),
  cta: withImages(v.cta),
});

// The form as Guardar sends it
export type SiteDraft = Omit<SiteValues, 'sections'> & { sections: Record<keyof SiteSectionsContent, SentSection> & { saved: true } };

// The form as it is saved: empty highlights and slides dropped, blocks marked as saved. Shared by Guardar
// (saveSiteAction) and the live preview, so the preview shows exactly what saving would publish
export const siteDraftOf = (v: SiteValues): SiteDraft => ({
  ...v,
  highlights: v.highlights.filter((h) => h.title.trim() || h.text.trim()),
  hero: { ...v.hero, slides: v.hero.slides.filter((sl) => sl.url.trim() || sl.alt.trim() || sl.posterUrl.trim() || sl.caption.trim()) },
  sections: { ...sectionsOf(v.sections), saved: true as const },
});
