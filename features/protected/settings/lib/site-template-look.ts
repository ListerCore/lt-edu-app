import type { InstitutionType } from '@/features/protected/dashboard/types';
import { stripHighlightMarkers } from '@/lib/highlight-text';
import { SITE_HERO_VARIANTS, SITE_STYLES, sectionLabel } from '@/lib/site-sections';
import type { SiteSectionKey } from '@/lib/types';
import type { SiteTemplateValues } from '../types';

// What the templates panel reads of a design (a saved template or the form being edited) to draw and compare it

// The home blocks that show, in their order; the closing call to action always goes last
export const visibleBlocksOf = (look: SiteTemplateValues): SiteSectionKey[] => {
  const ordered: SiteSectionKey[] = [...look.design.order, 'cta'];
  return ordered.filter((k, i) => ordered.indexOf(k) === i && look.sections[k]?.enabled);
};

export const heroVariantLabelOf = (look: SiteTemplateValues): string => SITE_HERO_VARIANTS.find(({ key }) => key === look.design.variants.hero)?.label ?? SITE_HERO_VARIANTS[0].label;

export const styleLabelOf = (look: SiteTemplateValues): string => SITE_STYLES.find(({ key }) => key === look.design.style)?.label ?? look.design.style;

const activeNoticesOf = (look: SiteTemplateValues): number => (look.design.announcementBar.enabled ? look.design.announcementBar.items.length : 0);

// The short chips of a card: style, cover, blocks, and the extra pages and notices it brings
export const lookChipsOf = (look: SiteTemplateValues): string[] => {
  const blocks = visibleBlocksOf(look).length;
  const notices = activeNoticesOf(look);
  return [
    styleLabelOf(look),
    heroVariantLabelOf(look),
    blocks === 1 ? '1 bloque' : `${blocks} bloques`,
    ...(look.design.about?.enabled ? ['Nosotros'] : []),
    ...(notices > 0 ? [notices === 1 ? '1 aviso' : `${notices} avisos`] : []),
    ...(look.design.popup ? ['Ventana emergente'] : []),
  ];
};

// One line of the "before → after" list; colors draw as swatches
export interface LookChange {
  label: string;
  before: string;
  after: string;
  color?: boolean;
}

const yesNo = (v: boolean): string => (v ? 'Sí' : 'No');

// What applying a template changes in the form, part by part; parts that stay equal are left out
export const lookChangesOf = (current: SiteTemplateValues, next: SiteTemplateValues, type: InstitutionType): LookChange[] => {
  const blocksOf = (look: SiteTemplateValues): string => visibleBlocksOf(look).map((k) => sectionLabel(k, type)).join(', ') || 'Ninguno';
  const rows: LookChange[] = [
    { label: 'Color principal', before: current.primaryColor, after: next.primaryColor, color: true },
    { label: 'Color de acento', before: current.accentColor, after: next.accentColor, color: true },
    { label: 'Estilo', before: styleLabelOf(current), after: styleLabelOf(next) },
    { label: 'Portada', before: heroVariantLabelOf(current), after: heroVariantLabelOf(next) },
    { label: 'Título de portada', before: stripHighlightMarkers(current.heroTitle), after: stripHighlightMarkers(next.heroTitle) },
    { label: 'Bloques visibles', before: blocksOf(current), after: blocksOf(next) },
    { label: 'Página Nosotros', before: yesNo(Boolean(current.design.about?.enabled)), after: yesNo(Boolean(next.design.about?.enabled)) },
    { label: 'Barra de avisos', before: String(activeNoticesOf(current)), after: String(activeNoticesOf(next)) },
  ];
  return rows.filter((r) => r.before.trim().toLowerCase() !== r.after.trim().toLowerCase());
};

// Lower case without accents, so a search for "basico" finds "Básico"
const fold = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

// True when every word typed appears in the template's name, note or chips
export const matchesTemplateSearch = (query: string, haystack: string[]): boolean => {
  const text = fold(haystack.join(' '));
  return fold(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => text.includes(w));
};
