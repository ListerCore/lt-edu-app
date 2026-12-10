'use client';

import { useTransition } from 'react';
import { sileo } from 'sileo';
import { runAcademicAction } from '@/features/protected/academic/hooks/use-academic-form';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import { siteMediaPath } from '@/lib/brand';
import { formatBytes, OPTIMIZABLE_IMAGE_TYPES, optimizeImageToWebp, type OptimizedImage } from '@/lib/image-to-webp';
import { uploadSiteSectionImageAction } from '../actions/site-hero';

// Same limit as lt-edu-api (domain.MaxSiteSectionImageBytes); the optimizer aims a bit below it
export const SITE_SECTION_IMAGE_MAX_BYTES = 400 * 1024;
const TARGET_BYTES = Math.floor(SITE_SECTION_IMAGE_MAX_BYTES * 0.95);
// Pictures the file picker offers: anything the optimizer turns into WebP
export const SITE_SECTION_IMAGE_TYPES = OPTIMIZABLE_IMAGE_TYPES;

export interface SiteImageUploadOptions {
  // Longest side kept after optimizing (logos need less than full-width photos)
  maxDimension?: number;
}

export interface SiteSectionImageState {
  isPending: boolean;
  // Optimizes and uploads the file, then hands its stored name to done (the form keeps it until Guardar)
  upload: (file: File, done: (name: string) => void, options?: SiteImageUploadOptions) => void;
  // Same upload, but hands the full public https address: for fields that only take URLs (logo, slides, posters)
  uploadAsUrl: (file: File, done: (url: string) => void, options?: SiteImageUploadOptions) => void;
  // Several files one after another; done gets the stored names of the ones that went up, in order, once at the end
  uploadMany: (files: File[], done: (names: string[]) => void, options?: SiteImageUploadOptions) => void;
}

// Images uploaded from Configuración › Sitio web: every file is re-encoded to WebP in the browser (light, same look)
// and kept by lt-edu-api in the institution's media folder
export const useSiteSectionImage = (): SiteSectionImageState => {
  const slug = useInstitutionSlug();
  const [isPending, startTransition] = useTransition();

  // Optimizes one file and uploads it; '' when it could not (the error toast is already shown)
  const send = async (file: File, options: SiteImageUploadOptions | undefined, quiet: boolean): Promise<string> => {
    // Optimize first: any size goes in, a WebP within the API limit comes out
    let optimized: OptimizedImage;
    try {
      optimized = await optimizeImageToWebp(file, { maxBytes: TARGET_BYTES, maxDimension: options?.maxDimension ?? 1920 });
    } catch (error) {
      sileo.error({ title: 'No se pudo subir', description: `${file.name}: ${error instanceof Error ? error.message : 'No pudimos procesar la imagen.'}` });
      return '';
    }
    const form = new FormData();
    form.set('file', optimized.file);
    const result = await runAcademicAction(uploadSiteSectionImageAction(slug, form));
    if (!result.ok || !result.data) return '';
    if (!quiet && optimized.file !== file) sileo.success({ title: 'Imagen optimizada', description: `${formatBytes(optimized.originalBytes)} → ${formatBytes(optimized.file.size)} en WebP (${optimized.width} × ${optimized.height} px).` });
    return result.data;
  };

  const upload = (file: File, done: (name: string) => void, options?: SiteImageUploadOptions): void => {
    startTransition(async (): Promise<void> => {
      const name = await send(file, options, false);
      if (name) done(name);
    });
  };

  // One at a time, so the API is not flooded and a failed file does not stop the rest
  const uploadMany = (files: File[], done: (names: string[]) => void, options?: SiteImageUploadOptions): void => {
    startTransition(async (): Promise<void> => {
      const names: string[] = [];
      for (const file of files) {
        const name = await send(file, options, true);
        if (name) names.push(name);
      }
      if (names.length > 0) sileo.success({ title: names.length === 1 ? 'Foto subida' : `${names.length} fotos subidas`, description: 'Optimizadas en WebP. Recuerda guardar.' });
      done(names);
    });
  };

  // The stored name served by the site's own relay, as an absolute address so URL-only fields accept it
  const uploadAsUrl = (file: File, done: (url: string) => void, options?: SiteImageUploadOptions): void => upload(file, (name): void => done(`${window.location.origin}${siteMediaPath(slug, name)}`), options);

  return { isPending, upload, uploadAsUrl, uploadMany };
};
