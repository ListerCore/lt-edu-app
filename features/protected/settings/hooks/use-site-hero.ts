'use client';

import { useTransition } from 'react';
import { sileo } from 'sileo';
import { runAcademicAction } from '@/features/protected/academic/hooks/use-academic-form';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import { removeSiteHeroAction, uploadSiteHeroAction } from '../actions/site-hero';

// Same limits as lt-edu-api (domain.MaxSiteHeroBytes and the sniffed types): checked here to spare the upload
export const SITE_HERO_MAX_BYTES = 600 * 1024;
export const SITE_HERO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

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
    if (!SITE_HERO_TYPES.includes(file.type)) {
      sileo.error({ title: 'No se pudo subir', description: 'La portada debe ser una imagen JPG, PNG o WebP.' });
      return;
    }
    if (file.size > SITE_HERO_MAX_BYTES) {
      sileo.error({ title: 'No se pudo subir', description: `La portada pesa ${Math.round(file.size / 1024)} KB y el máximo es 600 KB. Redúcela (por ejemplo a 1600 px de ancho) y vuelve a subirla.` });
      return;
    }
    startTransition(async (): Promise<void> => {
      const form = new FormData();
      form.set('file', file);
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
