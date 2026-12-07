'use client';

import { useAcademicForm } from '@/features/protected/academic/hooks/use-academic-form';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import type { InstitutionType } from '@/features/protected/dashboard/types';
import { resolveSiteDesign, resolveSiteSections, SITE_SECTION_KEYS } from '@/lib/site-sections';
import { isSocialUrl, SOCIAL_NETWORKS } from '@/lib/social-networks';
import { saveSiteAction } from '../actions/save-site';
import type { FormState, Site, SiteValues } from '../types';

const HTTPS = /^https:\/\/[^\s<>"]+$/;
const COLOR = /^#[0-9a-f]{6}$/i;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const SLOTS = 3;

const initialOf = (s: Site, type: InstitutionType): SiteValues => ({
  displayName: s.displayName,
  tagline: s.tagline,
  description: s.description,
  logoUrl: s.logoUrl,
  primaryColor: s.primaryColor,
  accentColor: s.accentColor,
  phone: s.phone,
  whatsappNumber: s.whatsappNumber,
  whatsappMessage: s.whatsappMessage,
  emailInfo: s.emailInfo,
  emailSupport: s.emailSupport,
  emailPrivacy: s.emailPrivacy,
  address: s.address,
  city: s.city,
  mapsUrl: s.mapsUrl,
  facebookUrl: s.facebookUrl,
  instagramUrl: s.instagramUrl,
  youtubeUrl: s.youtubeUrl,
  tiktokUrl: s.tiktokUrl,
  heroBadge: s.heroBadge,
  heroTitle: s.heroTitle,
  heroSubtitle: s.heroSubtitle,
  highlights: Array.from({ length: SLOTS }, (_, i) => ({ title: s.highlights[i]?.title ?? '', text: s.highlights[i]?.text ?? '' })),
  sections: resolveSiteSections(s.sections, type),
  design: resolveSiteDesign(s.design),
});

// The API checks all of this again; here it only saves a round trip for the common mistakes
const validate = (v: SiteValues): Record<string, string> => {
  const errors: Record<string, string> = {};
  for (const key of ['logoUrl', 'mapsUrl'] as const) if (v[key].trim() && !HTTPS.test(v[key].trim())) errors[key] = 'Escribe la dirección completa, con https://.';
  for (const network of SOCIAL_NETWORKS) if (v[network.key].trim() && !isSocialUrl(network, v[network.key].trim())) errors[network.key] = `Pega el enlace completo de ${network.label}, con https://.`;
  for (const key of ['primaryColor', 'accentColor'] as const) if (v[key].trim() && !COLOR.test(v[key].trim())) errors[key] = 'Usa un color en formato #rrggbb.';
  for (const key of ['emailInfo', 'emailSupport', 'emailPrivacy'] as const) if (v[key].trim() && !EMAIL.test(v[key].trim())) errors[key] = 'Correo no válido.';
  if (!/^(\d{8,15})?$/.test(v.whatsappNumber.replace(/[\s+-]/g, ''))) errors.whatsappNumber = 'Solo números, con el código de país (51 y 9 dígitos).';
  if (v.highlights.some((h) => h.text.trim() && !h.title.trim())) errors.highlights = 'Cada destacado necesita un título.';
  for (const key of SITE_SECTION_KEYS) {
    const items = v.sections[key].items.filter((it) => it.title.trim() || it.text.trim());
    if (key === 'faq' && items.some((it) => !it.title.trim() || !it.text.trim())) errors['sections.faq'] = 'Cada pregunta necesita su respuesta.';
    if ((key === 'platform' || key === 'benefits' || key === 'enrollment') && items.some((it) => !it.title.trim())) errors[`sections.${key}`] = 'Cada elemento necesita un título.';
  }
  return errors;
};

// Configuración › Sitio web form: the whole site is saved at once
export const useSaveSite = ({ site, type, canDesign, onSaved }: { site: Site; type: InstitutionType; canDesign: boolean; onSaved: () => void }): FormState<SiteValues> => {
  const slug = useInstitutionSlug();
  return useAcademicForm({
    initial: initialOf(site, type),
    validate,
    save: (v: SiteValues) => saveSiteAction(slug, { ...v, primaryColor: v.primaryColor.trim().toLowerCase(), accentColor: v.accentColor.trim().toLowerCase() }, canDesign),
    onSaved: () => onSaved(),
    successTitle: 'Sitio web guardado',
  });
};
