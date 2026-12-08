'use client';

import { useTransition } from 'react';
import { sileo } from 'sileo';
import { runAcademicAction } from '@/features/protected/academic/hooks/use-academic-form';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import { removeSiteVideoAction, uploadSiteVideoAction } from '../actions/site-hero';
import type { SiteHeroState } from './use-site-hero';

// Same limits as lt-edu-api (domain.MaxSiteVideoBytes): checked here to spare the upload
const MAX_BYTES = 6 * 1024 * 1024;
export const SITE_VIDEO_TYPE = 'video/mp4';

// Cover video of Configuración › Sitio web: uploads or removes it right away, then calls onDone
export const useSiteVideo = ({ onDone }: { onDone: () => void }): SiteHeroState => {
  const slug = useInstitutionSlug();
  const [isPending, startTransition] = useTransition();

  const upload = (file: File): void => {
    if (file.type !== SITE_VIDEO_TYPE) {
      sileo.error({ title: 'No se pudo subir', description: 'El video de portada debe ser un archivo MP4.' });
      return;
    }
    if (file.size > MAX_BYTES) {
      sileo.error({ title: 'No se pudo subir', description: `El video pesa ${(file.size / 1024 / 1024).toFixed(1)} MB y el máximo es 6 MB. Recórtalo a 10 o 15 segundos o comprímelo.` });
      return;
    }
    startTransition(async (): Promise<void> => {
      const form = new FormData();
      form.set('file', file);
      if ((await runAcademicAction(uploadSiteVideoAction(slug, form))).ok) onDone();
    });
  };

  const remove = (): void => {
    startTransition(async (): Promise<void> => {
      if ((await runAcademicAction(removeSiteVideoAction(slug))).ok) onDone();
    });
  };

  return { isPending, upload, remove };
};
