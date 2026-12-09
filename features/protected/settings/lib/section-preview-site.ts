import type { InstitutionType } from '@/features/protected/dashboard/types';
import { isHexColor, siteMediaPath } from '@/lib/brand';
import { siteConfig } from '@/lib/site';
import { resolveSectionImages, resolveSiteHero } from '@/lib/site-sections';
import type { SiteConfig, SiteSectionKey } from '@/lib/types';
import type { SiteValues } from '../types';

// The site the Editor visual preview draws one block of: the form's unsaved values over the platform defaults. Levels
// and forms of attention live in the academic structure, not in the form: the preview uses sample ones of the kind

const sampleLevels: Record<InstitutionType, Array<{ name: string; description: string; grades: string[] }>> = {
  EBR: [
    { name: 'Inicial', description: 'Ciclo II: niños de 3 a 5 años.', grades: ['3 años', '4 años', '5 años'] },
    { name: 'Primaria', description: 'Ciclos III, IV y V.', grades: ['1.° grado', '2.° grado', '3.° grado', '4.° grado', '5.° grado', '6.° grado'] },
    { name: 'Secundaria', description: 'Ciclos VI y VII.', grades: ['1.° año', '2.° año', '3.° año', '4.° año', '5.° año'] },
  ],
  EBA: [
    { name: 'Inicial e Intermedio', description: 'Ciclos de alfabetización y primaria.', grades: ['1.° grado', '2.° grado', '3.° grado'] },
    { name: 'Avanzado', description: 'Secundaria para jóvenes y adultos.', grades: ['1.° grado', '2.° grado', '3.° grado', '4.° grado'] },
  ],
  EBE: [
    { name: 'Inicial', description: 'Atención temprana.', grades: ['3 años', '4 años', '5 años'] },
    { name: 'Primaria', description: 'Educación básica especial.', grades: ['1.° grado', '2.° grado', '3.° grado'] },
  ],
  CEPRE: [
    { name: 'Ciencias', description: 'Ingenierías y ciencias de la salud.', grades: ['Ciclo regular', 'Ciclo intensivo'] },
    { name: 'Letras', description: 'Humanidades y ciencias sociales.', grades: ['Ciclo regular', 'Ciclo intensivo'] },
  ],
  IEST: [
    { name: 'Computación e Informática', description: 'Programa de estudios de tres años.', grades: ['I semestre', 'II semestre', 'III semestre'] },
    { name: 'Contabilidad', description: 'Programa de estudios de tres años.', grades: ['I semestre', 'II semestre', 'III semestre'] },
  ],
};

export const previewSiteOf = (v: SiteValues, type: InstitutionType, k: SiteSectionKey, institution: string): SiteConfig => {
  const primary = isHexColor(v.primaryColor) ? v.primaryColor : '';
  const name = v.displayName.trim() || 'Tu institución';
  return {
    ...siteConfig,
    name,
    institutionType: type,
    whatsapp: { number: v.whatsappNumber.replace(/\D/g, ''), message: v.whatsappMessage },
    office: { ...siteConfig.office, city: v.city },
    brand: {
      logoUrl: v.logoUrl,
      heroUrl: '',
      heroVideoUrl: '',
      social: [],
      primaryColor: primary,
      accentColor: isHexColor(v.accentColor) ? v.accentColor : primary,
      hero: { badge: v.heroBadge, title: v.heroTitle, subtitle: v.heroSubtitle, highlights: v.highlights, ...resolveSiteHero(v.hero) },
      // The block is drawn even while it is off, so its look can be set before turning it on
      sections: resolveSectionImages({ ...v.sections, [k]: { ...v.sections[k], enabled: true } }, (file) => siteMediaPath(institution, file)),
      design: v.design,
      levels: sampleLevels[type],
      attentionModes: ['in_person', 'blended', 'distance'],
    },
  };
};
