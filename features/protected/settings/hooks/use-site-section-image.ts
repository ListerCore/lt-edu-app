'use client';

import { useTransition } from 'react';
import { sileo } from 'sileo';
import { runAcademicAction } from '@/features/protected/academic/hooks/use-academic-form';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import { uploadSiteSectionImageAction } from '../actions/site-hero';

// Same limits as lt-edu-api (domain.MaxSiteSectionImageBytes and the sniffed types): checked here to spare the upload
export const SITE_SECTION_IMAGE_MAX_BYTES = 400 * 1024;
export const SITE_SECTION_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export interface SiteSectionImageState {
  isPending: boolean;
  // Uploads the file and hands its stored name to done (the form keeps it until Guardar)
  upload: (file: File, done: (name: string) => void) => void;
}

// Image of a home block or card in Configuración › Sitio web › Secciones › Contenido
export const useSiteSectionImage = (): SiteSectionImageState => {
  const slug = useInstitutionSlug();
  const [isPending, startTransition] = useTransition();

  const upload = (file: File, done: (name: string) => void): void => {
    if (!SITE_SECTION_IMAGE_TYPES.includes(file.type)) {
      sileo.error({ title: 'No se pudo subir', description: 'La imagen debe ser JPG, PNG o WebP.' });
      return;
    }
    if (file.size > SITE_SECTION_IMAGE_MAX_BYTES) {
      sileo.error({ title: 'No se pudo subir', description: `La imagen pesa ${Math.round(file.size / 1024)} KB y el máximo es 400 KB. Redúcela (por ejemplo a 1200 px de ancho) y vuelve a subirla.` });
      return;
    }
    startTransition(async (): Promise<void> => {
      const form = new FormData();
      form.set('file', file);
      const result = await runAcademicAction(uploadSiteSectionImageAction(slug, form));
      if (result.ok && result.data) done(result.data);
    });
  };

  return { isPending, upload };
};
