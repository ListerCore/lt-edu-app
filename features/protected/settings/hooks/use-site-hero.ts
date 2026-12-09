'use client';

import { useTransition } from 'react';
import { sileo } from 'sileo';
import { runAcademicAction } from '@/features/protected/academic/hooks/use-academic-form';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import { OPTIMIZABLE_IMAGE_TYPES, optimizeImageToWebp, type OptimizedImage } from '@/lib/image-to-webp';
import { removeSiteHeroAction, uploadSiteHeroAction } from '../actions/site-hero';

// Same limit as lt-edu-api (domain.MaxSiteHeroBytes); the optimizer aims a bit below it
export const SITE_HERO_MAX_BYTES = 600 * 1024;
// Pictures the file picker offers: anything the optimizer turns into WebP
export const SITE_HERO_TYPES = OPTIMIZABLE_IMAGE_TYPES;

export interface SiteHeroState {
  isPending: boolean;
  upload: (file: File) => void;
  remove: () => void;
}

// Cover image of Configuración › Sitio web: uploads or removes it right away (not with the form's Guardar), then
// calls onDone so the page reloads with the new cover
export const useSiteHero = ({ onDone }: { onDone: () => void }): SiteHeroState => {
  const slug = useInstitutionSlug();
  const [isPending, startTransition] = useTransition();

  const upload = (file: File): void => {
    startTransition(async (): Promise<void> => {
      // Re-encode to WebP in the browser first: a heavy photo fits the 600 KB limit without visible loss
      let optimized: OptimizedImage;
      try {
        optimized = await optimizeImageToWebp(file, { maxBytes: Math.floor(SITE_HERO_MAX_BYTES * 0.95), maxDimension: 2400 });
      } catch (error) {
        sileo.error({ title: 'No se pudo subir', description: error instanceof Error ? error.message : 'No pudimos procesar la portada.' });
        return;
      }
      const form = new FormData();
      form.set('file', optimized.file);
      if ((await runAcademicAction(uploadSiteHeroAction(slug, form))).ok) onDone();
    });
  };

  const remove = (): void => {
    startTransition(async (): Promise<void> => {
      if ((await runAcademicAction(removeSiteHeroAction(slug))).ok) onDone();
    });
  };

  return { isPending, upload, remove };
};
