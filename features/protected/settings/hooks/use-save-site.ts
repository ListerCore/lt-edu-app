'use client';

import { useAcademicForm } from '@/features/protected/academic/hooks/use-academic-form';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import type { InstitutionType } from '@/features/protected/dashboard/types';
import { ANNOUNCEMENT_HREF_PATTERN, ANNOUNCEMENT_ID_PATTERN, ANNOUNCEMENT_LIMITS } from '@/lib/announcement-bar';
import { extractYouTubeId, HTTPS_URL, isSectionImage, resolveSiteDesign, resolveSiteHero, resolveSiteSections, SITE_HERO_LIMITS, SITE_HREF, SITE_SECTION_KEYS, SITE_SECTION_LIMITS, validateHeroHeadlinePattern } from '@/lib/site-sections';
import { sitePopupStyleError } from '@/lib/site-popup';
import { gradientMarksError } from '@/lib/gradient-text';
import { designTokensErrors } from '@/lib/site-design-tokens';
import { isSocialUrl, SOCIAL_NETWORKS } from '@/lib/social-networks';
import { saveSiteAction } from '../actions/save-site';
import type { FormState, Site, SiteValues } from '../types';

const HTTPS = /^https:\/\/[^\s<>"]+$/;
const COLOR = /^#[0-9a-f]{6}$/i;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const SLOTS = SITE_HERO_LIMITS.highlights;

// The form values of a stored site; also turns a saved template into values the form can take
export const initialOf = (s: Site, type: InstitutionType): SiteValues => ({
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
  highlights: Array.from({ length: SLOTS }, (_, i) => ({ title: s.highlights[i]?.title ?? '', text: s.highlights[i]?.text ?? '', icon: s.highlights[i]?.icon ?? '' })),
  hero: resolveSiteHero(s.hero),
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
  const titlePatternErr = validateHeroHeadlinePattern(v.heroTitle);
  if (titlePatternErr) errors.heroTitle = titlePatternErr;
  const badgePatternErr = validateHeroHeadlinePattern(v.heroBadge);
  if (badgePatternErr) errors.heroBadge = badgePatternErr;
  if (v.highlights.some((h) => h.text.trim() && !h.title.trim())) errors.highlights = 'Cada destacado necesita un título.';
  const { promo, primaryCta, slides, featureLine, trustLine, secondaryCta } = v.hero;
  if ((featureLine.enabled && !featureLine.text.trim()) || (trustLine.enabled && !trustLine.text.trim())) errors['hero.lines'] = 'Escribe el texto de la línea destacada o desactívala.';
  if (promo.enabled && !promo.value.trim()) errors['hero.promo'] = 'Escribe el valor de la promoción o desactívala.';
  if (primaryCta.href.trim() && !SITE_HREF.test(primaryCta.href.trim())) errors['hero.primaryCta'] = 'El destino del botón debe empezar con https://, / o #.';
  if (secondaryCta.href.trim() && !SITE_HREF.test(secondaryCta.href.trim())) errors['hero.secondaryCta'] = 'El destino del botón secundario debe empezar con https://, / o #.';
  else if (!secondaryCta.hide && secondaryCta.kind === 'custom' && (!secondaryCta.label.trim() || !secondaryCta.href.trim())) errors['hero.secondaryCta'] = 'Un botón secundario personalizado necesita texto y destino.';
  const filled = slides.filter((sl) => sl.url.trim() || sl.alt.trim() || sl.posterUrl.trim() || sl.caption.trim());
  for (const sl of filled) {
    const isYt = sl.kind === 'youtube' || (sl.kind === 'video' && Boolean(extractYouTubeId(sl.url)));
    if (isYt) {
      if (!extractYouTubeId(sl.url)) {
        errors['hero.slides'] = 'Ingresa una dirección válida de YouTube (https://youtube.com/watch?v=… o https://youtu.be/…).';
        break;
      }
    } else if (!HTTPS_URL.test(sl.url.trim()) || (sl.posterUrl.trim() !== '' && !HTTPS_URL.test(sl.posterUrl.trim()))) {
      errors['hero.slides'] = 'Escribe la dirección completa de cada imagen o video, con https://.';
      break;
    } else if (sl.kind === 'image' && !sl.alt.trim()) {
      errors['hero.slides'] = 'Describe cada imagen en una frase (para lectores de pantalla).';
      break;
    }
  }
  for (const key of SITE_SECTION_KEYS) {
    const items = v.sections[key].items.filter((it) => it.title.trim() || it.text.trim());
    if (key === 'faq' && items.some((it) => !it.title.trim() || !it.text.trim())) errors['sections.faq'] = 'Cada pregunta necesita su respuesta.';
    if ((key === 'platform' || key === 'benefits' || key === 'structure' || key === 'enrollment') && items.some((it) => !it.title.trim())) errors[`sections.${key}`] = 'Cada elemento necesita un título.';
    if (key === 'structure' && items.length > SITE_SECTION_LIMITS.structure) errors['sections.structure'] = `Hasta ${SITE_SECTION_LIMITS.structure} elementos en esta sección.`;
    const images = [v.sections[key].imageUrl ?? '', ...items.map((it) => it.imageUrl ?? '')].map((u) => u.trim()).filter(Boolean);
    if (images.some((u) => !isSectionImage(u))) errors[`sections.${key}`] = 'Sube la imagen o escribe su dirección completa, con https://.';
  }
  for (const [key, st] of Object.entries(v.design.sectionStyles)) {
    const colors = [st.backgroundColor, st.cardBackgroundColor, st.textColor, st.mutedColor, st.accentColor].filter(Boolean);
    if (colors.some((c) => !COLOR.test(c))) errors[`design.sectionStyles.${key}`] = 'Los colores personalizados deben usar el formato #rrggbb.';
    else if ((st.background === 'custom' && !st.backgroundColor) || (st.cardBackground === 'custom' && !st.cardBackgroundColor)) errors[`design.sectionStyles.${key}`] = 'Elige el color del fondo personalizado.';
  }
  const ab = v.design.announcementBar;
  if (ab.items.length > ANNOUNCEMENT_LIMITS.items) errors['design.announcementBar'] = `Hasta ${ANNOUNCEMENT_LIMITS.items} barras de anuncios configuradas.`;
  const seenIds = new Set<string>();
  for (const it of ab.items) {
    const id = it.id.trim().toLowerCase();
    if (!ANNOUNCEMENT_ID_PATTERN.test(id)) {
      errors['design.announcementBar'] = 'Cada barra necesita un identificador válido (minúsculas, números o guiones).';
      break;
    }
    if (seenIds.has(id)) {
      errors['design.announcementBar'] = `No puede haber dos barras con el mismo identificador (${id}).`;
      break;
    }
    seenIds.add(id);
    if ((it.bgColor.trim() && !COLOR.test(it.bgColor.trim())) || (it.textColor.trim() && !COLOR.test(it.textColor.trim()))) {
      errors['design.announcementBar'] = 'Los colores personalizados de la barra deben usar formato #rrggbb.';
      break;
    }
    if (it.cta.href.trim() && !ANNOUNCEMENT_HREF_PATTERN.test(it.cta.href.trim())) {
      errors['design.announcementBar'] = 'El enlace del botón de la barra debe empezar con https://, / o #.';
      break;
    }
    if (it.startAt && it.endAt && it.startAt >= it.endAt) {
      errors['design.announcementBar'] = 'La fecha de fin de la barra debe ser posterior a la de inicio.';
      break;
    }
    if (it.status !== 'inactive') {
      if (it.status === 'scheduled' && (!it.startAt || !it.endAt)) {
        errors['design.announcementBar'] = 'Las barras programadas necesitan fecha de inicio y fin.';
        break;
      }
      if (it.kind === 'carousel') {
        const validSlides = it.slides.filter((sl) => sl.source !== 'manual' || sl.text.trim() !== '');
        if (validSlides.length < ANNOUNCEMENT_LIMITS.minSlides || validSlides.length > ANNOUNCEMENT_LIMITS.maxSlides) {
          errors['design.announcementBar'] = 'El carrusel requiere entre 2 y 4 mensajes válidos.';
          break;
        }
      } else if (it.source === 'manual' && !it.text.trim()) {
        errors['design.announcementBar'] = 'Escribe el mensaje de la barra activa o elige una fuente automática.';
        break;
      }
      if (it.kind === 'cta' && (!it.cta.label.trim() || (it.source === 'manual' && !it.cta.href.trim()))) {
        errors['design.announcementBar'] = 'Las barras con CTA requieren etiqueta y enlace.';
        break;
      }
      if (it.kind === 'countdown' && !it.endAt) {
        errors['design.announcementBar'] = 'Las barras con cuenta regresiva requieren fecha y hora de fin.';
        break;
      }
      if (it.kind === 'coupon' && !it.couponCode.trim()) {
        errors['design.announcementBar'] = 'Las barras con cupón requieren un código copiable.';
        break;
      }
      if (it.kind === 'progress' && (it.progress.target <= 0 || it.progress.current < 0)) {
        errors['design.announcementBar'] = 'Las barras de progreso requieren una meta mayor a cero.';
        break;
      }
    }
  }
  // Home pop-up look (Anuncios): only the free-typed colors can be wrong, the rest comes from closed lists
  const popupError = sitePopupStyleError(v.design.popup);
  if (popupError) errors['design.popup'] = popupError;
  Object.assign(errors, designTokensErrors(v.design.tokens, v.design.customizationLevel));
  // "Nosotros" page: images and links must be safe (the API checks lengths and kinds again)
  const about = v.design.about;
  if (about) {
    // Every picture and link of the page: cover, round photos, bar buttons, blocks, their cards and featured card
    const images = [about.imageUrl, ...about.peopleImages, ...about.sections.flatMap((s) => [s.imageUrl, ...s.items.map((it) => it.imageUrl)])].map((u) => u.trim()).filter(Boolean);
    const hrefs = [about.ctaHref, about.secondaryCtaHref, ...about.subnavActions.map((a) => a.href), ...about.sections.flatMap((s) => [s.ctaHref, s.secondaryCtaHref, s.feature.linkHref, ...s.items.map((it) => it.href)])]
      .map((h) => h.trim())
      .filter(Boolean);
    if (images.some((u) => !isSectionImage(u))) errors['design.about'] = 'Sube cada imagen de la página Nosotros o escribe su dirección completa, con https://.';
    else if (hrefs.some((h) => !SITE_HREF.test(h))) errors['design.about'] = 'Los enlaces de la página Nosotros deben empezar con https://, / o #.';
    else if (about.enabled && !about.sections.some((s) => s.enabled)) errors['design.about'] = 'Activa al menos un bloque antes de publicar la página Nosotros.';
  }
  // Header button colors: #rrggbb or empty
  const header = v.design.header;
  if (header && [header.buttonBg, header.buttonText, header.secondaryBg, header.secondaryText].some((c) => c.trim() && !COLOR.test(c.trim()))) errors['design.header'] = 'Los colores de los botones deben usar el formato #rrggbb.';
  // Gold and gradients (Diseño): own palette colors in #rrggbb, its first and last one required
  const marksError = gradientMarksError(v.design.gradientMarks);
  if (marksError) errors['design.gradientMarks'] = marksError;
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
