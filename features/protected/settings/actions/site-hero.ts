'use server';

import { updateTag } from 'next/cache';
import { cookies } from 'next/headers';
import { SLUG_PATTERN } from '@/features/protected/academic/data/academic-data';
import { apiRequest, apiUpload } from '@/lib/api/server';
import { SESSION_COOKIE } from '@/lib/auth/cookies';
import { SITE_TAG } from '@/lib/site-server';
import type { AcademicResult } from '../types';

const signedOut = { ok: false, message: 'Tu sesión venció. Ingresa de nuevo.' } as const;

const sessionToken = async (): Promise<string | undefined> => (await cookies()).get(SESSION_COOKIE)?.value;

// Uploads the cover image (multipart "file") to lt-edu-api, which checks its type and weight and keeps it in the
// platform's storage; the cached site refreshes at once so the home shows it on the next load
export const uploadSiteHeroAction = async (slug: string, form: FormData): Promise<AcademicResult<string>> => {
  const token = await sessionToken();
  if (!token) return signedOut;
  if (!SLUG_PATTERN.test(slug)) return { ok: false, message: 'No encontramos la institución.' };
  const result = await apiUpload<{ hero_image: string }>(`/panel/sites/${slug}/hero`, form, { token });
  if (!result.ok) return { ok: false, message: result.error.message };
  updateTag(SITE_TAG);
  return { ok: true, data: result.data.hero_image, message: 'Portada actualizada.' };
};

// Takes the cover away: the home falls back to the brand colors and the logo
export const removeSiteHeroAction = async (slug: string): Promise<AcademicResult<null>> => {
  const token = await sessionToken();
  if (!token) return signedOut;
  if (!SLUG_PATTERN.test(slug)) return { ok: false, message: 'No encontramos la institución.' };
  const result = await apiRequest(`/panel/sites/${slug}/hero`, { method: 'DELETE', token });
  if (!result.ok) return { ok: false, message: result.error.message };
  updateTag(SITE_TAG);
  return { ok: true, data: null, message: 'Portada quitada.' };
};

// Uploads the cover video (multipart "file", MP4); same path and rules as the image
export const uploadSiteVideoAction = async (slug: string, form: FormData): Promise<AcademicResult<string>> => {
  const token = await sessionToken();
  if (!token) return signedOut;
  if (!SLUG_PATTERN.test(slug)) return { ok: false, message: 'No encontramos la institución.' };
  const result = await apiUpload<{ hero_video: string }>(`/panel/sites/${slug}/video`, form, { token });
  if (!result.ok) return { ok: false, message: result.error.message };
  updateTag(SITE_TAG);
  return { ok: true, data: result.data.hero_video, message: 'Video de portada actualizado.' };
};

// Takes the cover video away: the home keeps its photo
export const removeSiteVideoAction = async (slug: string): Promise<AcademicResult<null>> => {
  const token = await sessionToken();
  if (!token) return signedOut;
  if (!SLUG_PATTERN.test(slug)) return { ok: false, message: 'No encontramos la institución.' };
  const result = await apiRequest(`/panel/sites/${slug}/video`, { method: 'DELETE', token });
  if (!result.ok) return { ok: false, message: result.error.message };
  updateTag(SITE_TAG);
  return { ok: true, data: null, message: 'Video de portada quitado.' };
};

// Uploads an image for a home block or card (multipart "file"); lt-edu-api checks its type and weight, keeps it and
// answers its name, which the form keeps in imageUrl until Guardar
export const uploadSiteSectionImageAction = async (slug: string, form: FormData): Promise<AcademicResult<string>> => {
  const token = await sessionToken();
  if (!token) return signedOut;
  if (!SLUG_PATTERN.test(slug)) return { ok: false, message: 'No encontramos la institución.' };
  const result = await apiUpload<{ image: string }>(`/panel/sites/${slug}/media`, form, { token });
  if (!result.ok) return { ok: false, message: result.error.message };
  return { ok: true, data: result.data.image, message: 'Imagen subida. Guarda el sitio web para publicarla.' };
};
