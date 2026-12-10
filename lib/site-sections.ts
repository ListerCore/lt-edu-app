import type { InstitutionType } from '@/features/protected/dashboard/types';
import { resolveGradientMarks } from './gradient-text';
import { parseHighlightedText, stripHighlightMarkers } from './highlight-text';
import { resolveSectionStyles } from './site-section-styles';
import { resolveSitePopupStyle } from './site-popup';
import { resolveSiteAbout, resolveSiteHeader } from './site-about';
import { resolveCustomizationLevel, resolveDesignTokens } from './site-design-tokens';
import { createDefaultAnnouncementItem, resolveSiteAnnouncementBar } from './announcement-bar';
import type {
  AttentionMode,
  PlatformScreen,
  SiteBackgroundStyle,
  SiteDesignChoice,
  SiteHeroAlign,
  SiteHeroBlockSize,
  SiteHeroContent,
  SiteHeroContentBlockKey,
  SiteHeroCtaIcon,
  SiteHeroCtaSize,
  SiteHeroFontStyle,
  SiteHeroFrameStyle,
  SiteHeroHighlightStyle,
  SiteHeroLogoPosition,
  SiteHeroMediaAlign,
  SiteHeroMediaControlsMode,
  SiteHeroMediaPosition,
  SiteHeroMediaRadius,
  SiteHeroPromoIcon,
  SiteHeroPromoNoteStyle,
  SiteHeroPromoTone,
  SiteHeroSecondaryKind,
  SiteHeroSecondaryStyle,
  SiteHeroSlide,
  SiteHeroSubtitleSize,
  SiteHeroTitleGradient,
  SiteHeroTitleSize,
  SiteHeroVariant,
  SiteHighlight,
  SiteOrderedKey,
  SiteSectionContent,
  SiteSectionItem,
  SiteSectionKey,
  SiteSectionsContent,
  SiteSectionRadius,
  SiteStyle,
  SiteVariantKey,
} from './types';

// Blocks of an institution's home page below the cover (Configuración › Sitio web › Secciones de la portada) and the
// look the platform picks for them. Until dirección saves the blocks, the home page shows the suggested texts of the
// institution's kind, so a new client's site already looks finished; the panel starts from the same texts. Shared by
// the public site and the panel

export const SITE_SECTION_KEYS: SiteSectionKey[] = ['platform', 'benefits', 'modalities', 'structure', 'enrollment', 'faq', 'cta'];

// Limits the API enforces (see lt-edu-api validateSections)
export const SITE_SECTION_LIMITS = { platform: 4, benefits: 6, structure: 24, faq: 12, enrollment: 16, steps: 6 } as const;

export const ATTENTION_MODES: AttentionMode[] = ['in_person', 'blended', 'distance'];
export const attentionModeLabel: Record<AttentionMode, string> = { in_person: 'Presencial', blended: 'Semipresencial', distance: 'A distancia' };

// Icons a benefit card or structured hero line may use (the API accepts these keys only)
export const BENEFIT_ICONS = [
  { key: 'award', label: 'Medalla' },
  { key: 'graduation', label: 'Birrete' },
  { key: 'clock', label: 'Reloj' },
  { key: 'calendar', label: 'Calendario' },
  { key: 'smartphone', label: 'Celular' },
  { key: 'laptop', label: 'Laptop / Virtual' },
  { key: 'video', label: 'Video' },
  { key: 'globe', label: 'Mundo' },
  { key: 'landmark', label: 'Institución / MINEDU' },
  { key: 'users', label: 'Personas' },
  { key: 'book', label: 'Libro' },
  { key: 'shield', label: 'Escudo' },
  { key: 'badge-check', label: 'Verificado' },
  { key: 'sparkles', label: 'Destello' },
  { key: 'map', label: 'Ubicación' },
  { key: 'heart', label: 'Corazón' },
  { key: 'star', label: 'Estrella' },
] as const;

// Sample screens of the platform block, one per card (the API accepts these keys only)
export const PLATFORM_SCREENS: Array<{ key: PlatformScreen; label: string }> = [
  { key: 'class', label: 'Clase en vivo' },
  { key: 'assignments', label: 'Tareas' },
  { key: 'grades', label: 'Notas' },
  { key: 'attendance', label: 'Asistencia' },
];

const typeByKind: Record<string, InstitutionType> = { ebr: 'EBR', eba: 'EBA', ebe: 'EBE', cepre: 'CEPRE', institute: 'IEST' };

// Institution kind of the API (ebr, eba…) to the panel's type; unknown kinds read as EBR
export const institutionTypeOf = (kind: string): InstitutionType => typeByKind[kind] ?? 'EBR';

// Name of the structure block and of its menu link for each kind
export const structureLabel: Record<InstitutionType, { title: string; nav: string }> = {
  EBR: { title: 'Niveles y grados', nav: 'Niveles' },
  EBA: { title: 'Ciclos y grados', nav: 'Ciclos' },
  EBE: { title: 'Niveles y aulas', nav: 'Niveles' },
  CEPRE: { title: 'Áreas y aulas', nav: 'Áreas' },
  IEST: { title: 'Programas de estudio', nav: 'Programas' },
};

// Panel names of the blocks
export const sectionLabel = (key: SiteSectionKey, type: InstitutionType): string => ({ platform: 'Aula virtual', benefits: 'Beneficios', modalities: 'Formas de atención', structure: structureLabel[type].title, enrollment: 'Matrícula', faq: 'Preguntas frecuentes', cta: 'Llamado final' })[key];

// ---------- design (platform superadmin) ----------

export const SITE_STYLES: Array<{ key: SiteStyle; label: string; hint: string }> = [
  { key: 'modern', label: 'Moderno', hint: 'Esquinas redondeadas, degradados de la marca y sombras suaves.' },
  { key: 'institutional', label: 'Institucional', hint: 'Esquinas rectas y líneas finas: sobrio, para colegios tradicionales.' },
  { key: 'minimal', label: 'Minimalista', hint: 'Sin sombras ni fondos de color, mucho espacio y títulos grandes.' },
  { key: 'vivid', label: 'Vistoso', hint: 'Portada a pantalla completa con foto o video, títulos muy grandes, más color y muestras del aula virtual.' },
];

export const SITE_SECTION_RADII: Array<{ key: SiteSectionRadius; label: string }> = [
  { key: '', label: 'Según estilo' },
  { key: 'none', label: 'Recto' },
  { key: 'sm', label: 'Suave' },
  { key: 'md', label: 'Medio' },
  { key: 'lg', label: 'Redondeado' },
  { key: 'xl', label: 'Muy redondo' },
];

export const SITE_BACKGROUND_STYLES: Array<{ key: SiteBackgroundStyle; label: string; hint: string }> = [
  { key: 'grid', label: 'Cuadrícula técnica', hint: 'Cuadrícula sutil con halo de marca (actual).' },
  { key: 'none', label: 'Sin fondo (limpio)', hint: 'Fondo liso del tema sin cuadrícula ni halos.' },
  { key: 'glow', label: 'Halo suave', hint: 'Resplandor ambiental con los colores de marca.' },
  { key: 'dots', label: 'Puntos sutiles', hint: 'Trama minimalista de puntos con desvanecido.' },
  { key: 'mesh', label: 'Prisma diagonal', hint: 'Trazos geométricos suaves con doble acento.' },
];

export const DEFAULT_STYLE_RADIUS_PX: Record<SiteStyle, number> = {
  modern: 20,
  institutional: 4,
  minimal: 12,
  vivid: 28,
};

export const SECTION_RADIUS_PX_RE = /^([0-9]|[1-3][0-9]|40)px$/;
export const HERO_MEDIA_RADIUS_PX_RE = /^([0-9]|[1-3][0-9]|4[0-8])px$/;

export const isValidSectionRadius = (val: string | undefined): val is SiteSectionRadius =>
  !val || SITE_SECTION_RADII.some(({ key }) => key === val) || SECTION_RADIUS_PX_RE.test(val);

export const isValidHeroMediaRadius = (val: string | undefined): val is SiteHeroMediaRadius =>
  Boolean(val && (HERO_MEDIA_RADII.some(({ key }) => key === val) || HERO_MEDIA_RADIUS_PX_RE.test(val)));

export const parseSectionRadiusPx = (val: string | undefined, style: SiteStyle = 'modern'): number => {
  if (!val) return DEFAULT_STYLE_RADIUS_PX[style];
  if (val === 'none') return 0;
  if (val === 'sm') return 8;
  if (val === 'md') return 16;
  if (val === 'lg') return 24;
  if (val === 'xl') return 32;
  const parsed = Number.parseInt(val, 10);
  return Number.isFinite(parsed) ? Math.min(40, Math.max(0, parsed)) : DEFAULT_STYLE_RADIUS_PX[style];
};

export const resolveSectionRadiusVars = (val: SiteSectionRadius): Record<string, string> | undefined => {
  if (!val) return undefined;
  const px = parseSectionRadiusPx(val);
  return {
    '--site-radius': `${px}px`,
    '--site-radius-sm': `${Math.round(px * 0.68)}px`,
  };
};

export const parseHeroMediaRadiusPx = (val: string | undefined): number => {
  if (!val || val === 'md') return 20;
  if (val === 'none') return 0;
  if (val === 'sm') return 8;
  if (val === 'lg') return 24;
  if (val === 'xl') return 32;
  const parsed = Number.parseInt(val, 10);
  return Number.isFinite(parsed) ? Math.min(48, Math.max(0, parsed)) : 20;
};

export const resolveHeroMediaRadiusCss = (val: SiteHeroMediaRadius | undefined): string => `${parseHeroMediaRadiusPx(val)}px`;

export const SITE_ORDERED_KEYS: SiteOrderedKey[] = ['platform', 'benefits', 'modalities', 'structure', 'enrollment', 'faq'];

// Layouts of each block; the first one is the default (the API accepts these keys only)
export const SITE_VARIANTS: Record<SiteSectionKey, Array<{ key: string; label: string }>> = {
  platform: [{ key: 'screens', label: 'Pantallas' }],
  benefits: [
    { key: 'mosaic', label: 'Mosaico' },
    { key: 'grid', label: 'Grilla' },
  ],
  modalities: [
    { key: 'cards', label: 'Tarjetas' },
    { key: 'list', label: 'Lista' },
  ],
  structure: [
    { key: 'timeline', label: 'Línea de tiempo' },
    { key: 'cards', label: 'Tarjetas' },
    { key: 'architecture', label: 'Arquitectura académica' },
  ],
  enrollment: [
    { key: 'timeline', label: 'Línea de pasos' },
    { key: 'cards', label: 'Tarjetas numeradas' },
  ],
  faq: [
    { key: 'split', label: 'Dos columnas' },
    { key: 'simple', label: 'Lista simple' },
  ],
  cta: [
    { key: 'gradient', label: 'Degradado' },
    { key: 'simple', label: 'Sobrio' },
  ],
};

// Layouts of the cover (design.variants.hero); the first one is the default, so every site saved before the choice
// existed keeps its full-screen cover (the API accepts these keys only)
export const SITE_HERO_VARIANTS: Array<{ key: SiteHeroVariant; label: string; hint: string }> = [
  { key: 'cover', label: 'Fondo completo', hint: 'La foto de portada ocupa la pantalla y los textos van encima. Es la portada de siempre.' },
  { key: 'split_showcase', label: 'Dividido con multimedia', hint: 'Textos, destacados y botones a la izquierda; fotos o videos con controles a la derecha. Se arma solo con los datos del sitio.' },
];

// The stored design with every gap filled: known style, optional section rounding, every block once in order, variants
export const resolveSiteDesign = (
  remote:
    | {
        style: string;
        sectionRadius?: string;
        order: string[];
        variants: Record<string, string>;
        announcementBar?: unknown;
        sectionStyles?: Parameters<typeof resolveSectionStyles>[0];
        popup?: Parameters<typeof resolveSitePopupStyle>[0];
        customizationLevel?: string;
        tokens?: Parameters<typeof resolveDesignTokens>[0];
        about?: Parameters<typeof resolveSiteAbout>[0];
        header?: Parameters<typeof resolveSiteHeader>[0];
        gradientMarks?: Parameters<typeof resolveGradientMarks>[0];
      }
    | undefined,
): SiteDesignChoice => {
  const style = SITE_STYLES.some(({ key }) => key === remote?.style) ? (remote?.style as SiteStyle) : 'modern';
  const sectionRadius: SiteSectionRadius = isValidSectionRadius(remote?.sectionRadius) ? (remote?.sectionRadius ?? '') : '';
  const order = [...new Set((remote?.order ?? []).filter((k): k is SiteOrderedKey => SITE_ORDERED_KEYS.includes(k as SiteOrderedKey)))];
  // Orders saved before the platform block existed do not name it: it follows the cover
  if (!order.includes('platform')) order.unshift('platform');
  for (const k of SITE_ORDERED_KEYS) if (!order.includes(k)) order.push(k);
  const sectionVariants = Object.fromEntries(SITE_SECTION_KEYS.map((k) => [k, SITE_VARIANTS[k].some(({ key }) => key === remote?.variants?.[k]) ? (remote?.variants[k] as string) : SITE_VARIANTS[k][0].key])) as Record<SiteSectionKey, string>;
  const hero = SITE_HERO_VARIANTS.some(({ key }) => key === remote?.variants?.hero) ? (remote?.variants.hero as SiteHeroVariant) : SITE_HERO_VARIANTS[0].key;
  const background = SITE_BACKGROUND_STYLES.some(({ key }) => key === remote?.variants?.background) ? (remote?.variants.background as SiteBackgroundStyle) : SITE_BACKGROUND_STYLES[0].key;
  const variants: Record<SiteVariantKey, string> = { ...sectionVariants, hero, background };
  const announcementBar = resolveSiteAnnouncementBar(remote?.announcementBar as Parameters<typeof resolveSiteAnnouncementBar>[0]);
  // Left out while never configured: the home modal keeps its original look
  const popup = resolveSitePopupStyle(remote?.popup);
  const customizationLevel = remote?.customizationLevel ? resolveCustomizationLevel(remote.customizationLevel) : undefined;
  const tokens = resolveDesignTokens(remote?.tokens);
  // Left out while never configured: no /about page, and the header keeps its look
  const about = resolveSiteAbout(remote?.about as Parameters<typeof resolveSiteAbout>[0]);
  const header = resolveSiteHeader(remote?.header as Parameters<typeof resolveSiteHeader>[0]);
  const gradientMarks = resolveGradientMarks(remote?.gradientMarks);
  return {
    style,
    sectionRadius,
    order,
    variants,
    announcementBar,
    sectionStyles: resolveSectionStyles(remote?.sectionStyles),
    ...(popup ? { popup } : {}),
    ...(customizationLevel ? { customizationLevel } : {}),
    ...(tokens ? { tokens } : {}),
    ...(about ? { about } : {}),
    ...(header ? { header } : {}),
    ...(gradientMarks ? { gradientMarks } : {}),
  };
};

// ---------- split cover content (dirección) ----------

// Limits the API enforces (see lt-edu-api validateHero and validateSite)
export const SITE_HERO_LIMITS = { highlights: 4, coverHighlights: 3, slides: 3, promoLabel: 40, promoValue: 30, promoNote: 60, ctaLabel: 40, ctaHref: 300, lineText: 140, slideCaption: 80, url: 500, alt: 120 } as const;

// Icons the split cover's buttons may use (the API accepts these keys only)
export const HERO_CTA_ICONS: Array<{ key: SiteHeroCtaIcon; label: string }> = [
  { key: 'graduation', label: 'Birrete (matrícula)' },
  { key: 'pen', label: 'Lápiz (matrícula)' },
  { key: 'send', label: 'Enviar' },
  { key: 'arrow-right', label: 'Flecha →' },
  { key: 'sparkles', label: 'Destello' },
  { key: 'message', label: 'Mensaje' },
  { key: 'log-in', label: 'Ingresar' },
  { key: 'calendar', label: 'Calendario' },
  { key: 'phone', label: 'Teléfono' },
];

export const HERO_PROMO_ICONS: Array<{ key: SiteHeroPromoIcon; label: string }> = [
  { key: 'tag', label: 'Etiqueta' },
  { key: 'flame', label: 'Oferta / Fuego' },
  { key: 'sparkles', label: 'Destello' },
  { key: 'award', label: 'Medalla' },
  { key: 'percent', label: 'Descuento %' },
  { key: 'clock', label: 'Tiempo limitado' },
];

export const HERO_PROMO_TONES: Array<{ key: SiteHeroPromoTone; label: string; hint: string }> = [
  { key: 'warm', label: 'Cálido promocional', hint: 'Fondo crema/ámbar suave con borde dorado.' },
  { key: 'brand', label: 'Color de marca', hint: 'Tono suave derivado del color principal.' },
  { key: 'accent', label: 'Acento', hint: 'Resaltado cálido del color secundario.' },
];

export const HERO_PROMO_NOTE_STYLES: Array<{ key: SiteHeroPromoNoteStyle; label: string }> = [
  { key: 'pill', label: 'Píldora sólida' },
  { key: 'text', label: 'Texto destacado' },
];

export const HERO_ALIGNMENTS: Array<{ key: SiteHeroAlign; label: string }> = [
  { key: 'left', label: 'Izquierda clásica' },
  { key: 'center', label: 'Centrado Showcase' },
];

export const HERO_TITLE_GRADIENTS: Array<{ key: SiteHeroTitleGradient; label: string }> = [
  { key: 'asterisks', label: 'Solo *asteriscos*' },
  { key: 'full', label: 'Todo el título' },
];

export const HERO_HIGHLIGHT_STYLES: Array<{ key: SiteHeroHighlightStyle; label: string }> = [
  { key: 'soft', label: 'Fondo suave' },
  { key: 'solid', label: 'Ícono sólido de marca' },
];

export const HERO_TITLE_SIZES: Array<{ key: SiteHeroTitleSize; label: string; sample: string }> = [
  { key: 'compact', label: 'Pequeño', sample: '1.75–2.6rem' },
  { key: 'default', label: 'Mediano', sample: '2.1–3.4rem' },
  { key: 'large', label: 'Grande', sample: '2.4–4.0rem' },
  { key: 'display', label: 'Extra grande', sample: '2.7–4.6rem' },
];

export const HERO_SUBTITLE_SIZES: Array<{ key: SiteHeroSubtitleSize; label: string }> = [
  { key: 'sm', label: 'Pequeño' },
  { key: 'md', label: 'Mediano' },
  { key: 'lg', label: 'Grande' },
];

export const HERO_FONT_STYLES: Array<{ key: SiteHeroFontStyle; label: string; hint: string; fontFamily: string }> = [
  { key: 'modern', label: 'Moderna Sans', hint: 'Inter limpia y equilibrada.', fontFamily: 'var(--font-sans)' },
  { key: 'editorial', label: 'Clásica Serif', hint: 'Títulos con remate académico clásico.', fontFamily: 'Georgia, "Times New Roman", serif' },
  { key: 'geometric', label: 'Geométrica', hint: 'Trazos rectos de impacto visual.', fontFamily: '"Trebuchet MS", "Segoe UI", var(--font-sans)' },
  { key: 'humanist', label: 'Humanista', hint: 'Lectura amigable de cuerpo abierto.', fontFamily: 'Verdana, Tahoma, var(--font-sans)' },
  { key: 'tech', label: 'Técnica / Mono', hint: 'Estilo digital con acentos monoespaciados.', fontFamily: 'var(--font-mono)' },
];

export const HERO_CTA_SIZES: Array<{ key: SiteHeroCtaSize; label: string }> = [
  { key: 'sm', label: 'Pequeño' },
  { key: 'md', label: 'Mediano' },
  { key: 'lg', label: 'Grande' },
];

export const HERO_MEDIA_POSITIONS: Array<{ key: SiteHeroMediaPosition; label: string }> = [
  { key: 'right', label: 'Texto izq · Multimedia der' },
  { key: 'left', label: 'Multimedia izq · Texto der' },
  { key: 'bottom', label: 'Texto arriba · Multimedia abajo' },
  { key: 'top', label: 'Multimedia arriba · Texto abajo' },
];

export const HERO_MEDIA_ALIGNS: Array<{ key: 'start' | 'title' | 'center' | 'end'; label: string; hint: string }> = [
  { key: 'start', label: 'Arriba', hint: 'Alineado con el borde superior de la portada.' },
  { key: 'title', label: 'Nivel título', hint: 'Alineado con el título principal (debajo de la etiqueta).' },
  { key: 'center', label: 'Centro', hint: 'Centrado verticalmente respecto al contenido.' },
  { key: 'end', label: 'Abajo', hint: 'Alineado con los botones inferiores.' },
];

export const HERO_MEDIA_OFFSET_RE = /^offset:([0-9]|[1-9][0-9]|1[0-5][0-9]|160)px$/;

export const isValidHeroMediaAlign = (val: string | undefined): val is SiteHeroMediaAlign =>
  Boolean(val && (HERO_MEDIA_ALIGNS.some(({ key }) => key === val) || HERO_MEDIA_OFFSET_RE.test(val)));

export const parseHeroMediaOffsetPx = (align: SiteHeroMediaAlign | undefined): number | null => {
  if (!align || align === 'start') return 0;
  if (align === 'title') return 32;
  const m = align.match(/^offset:(\d+)px$/);
  return m ? Math.min(160, Math.max(0, Number.parseInt(m[1], 10))) : null;
};

export const resolveHeroMediaVerticalProps = (align: SiteHeroMediaAlign | undefined): { className: string; style?: Record<string, string> } => {
  if (align === 'center') return { className: 'lg:self-center' };
  if (align === 'end') return { className: 'lg:self-end' };
  const px = parseHeroMediaOffsetPx(align) ?? 0;
  return px > 0 ? { className: 'lg:self-start lg:mt-(--hero-media-mt)', style: { '--hero-media-mt': `${px}px` } } : { className: 'lg:self-start' };
};

export const HERO_FRAME_STYLES: Array<{ key: SiteHeroFrameStyle; label: string; hint: string }> = [
  { key: 'none', label: 'Sin marco', hint: 'Flota directo sobre el fondo.' },
  { key: 'subtle', label: 'Marco sutil adaptable', hint: 'Borde y superficie suaves que cambian entre modo claro y oscuro.' },
  { key: 'card', label: 'Tarjeta destacada', hint: 'Contenedor con acento institucional adaptable a claro y oscuro.' },
  { key: 'media_only', label: 'Solo marco en multimedia', hint: 'Bisel adaptable únicamente alrededor de la foto o video.' },
];

export const HERO_BLOCK_SIZES: Array<{ key: SiteHeroBlockSize; label: string }> = [
  { key: 'sm', label: 'Pequeño' },
  { key: 'md', label: 'Mediano' },
  { key: 'lg', label: 'Grande' },
];

export const HERO_CONTENT_BLOCKS: Array<{ key: SiteHeroContentBlockKey; label: string }> = [
  { key: 'badge', label: 'Etiqueta superior' },
  { key: 'title', label: 'Título principal (H1)' },
  { key: 'subtitle', label: 'Subtítulo' },
  { key: 'lines', label: 'Frases con ícono y respaldo' },
  { key: 'promo', label: 'Banda de promoción' },
  { key: 'highlights', label: 'Tarjetas destacadas' },
  { key: 'ctas', label: 'Botones de acción' },
];

export const DEFAULT_HERO_CONTENT_ORDER: SiteHeroContentBlockKey[] = ['badge', 'title', 'subtitle', 'lines', 'promo', 'highlights', 'ctas'];

export const resolveHeroContentOrder = (order: string[] | undefined): SiteHeroContentBlockKey[] => {
  const validSet = new Set<string>(DEFAULT_HERO_CONTENT_ORDER);
  const out: SiteHeroContentBlockKey[] = [];
  for (const item of order ?? []) {
    if (validSet.has(item) && !out.includes(item as SiteHeroContentBlockKey)) {
      out.push(item as SiteHeroContentBlockKey);
    }
  }
  for (const fallback of DEFAULT_HERO_CONTENT_ORDER) {
    if (!out.includes(fallback)) out.push(fallback);
  }
  return out;
};

// Shared light/dark adaptive frames used by both InstitutionHeroSplit and SiteHeroLivePreview
export const splitHeroOuterFrameClass: Record<SiteHeroFrameStyle, string> = {
  none: '',
  media_only: '',
  subtle:
    'rounded-[calc(var(--site-radius)+0.5rem)] border border-slate-200/90 bg-slate-50/85 ring-1 ring-slate-950/[0.03] shadow-[0_14px_38px_-22px_rgb(15_23_42/0.16)] dark:border-white/[0.12] dark:bg-slate-900/55 dark:ring-white/[0.04] dark:shadow-[0_18px_46px_-22px_rgb(0_0_0/0.7)]',
  card: 'rounded-[calc(var(--site-radius)+0.5rem)] border border-brand/25 bg-linear-to-br from-white via-slate-50/95 to-brand-soft/40 ring-1 ring-brand/10 shadow-[0_20px_50px_-24px_rgb(15_23_42/0.22)] dark:border-brand/35 dark:from-slate-900/90 dark:via-slate-900/75 dark:to-brand-soft/20 dark:ring-white/[0.06] dark:shadow-[0_22px_56px_-24px_rgb(0_0_0/0.78)]',
};

export const splitHeroMediaBezelClass: Record<SiteHeroFrameStyle, string> = {
  none: '',
  subtle: 'rounded-[1.6rem] border border-slate-200/90 bg-white/90 p-1.5 shadow-sm dark:border-white/[0.12] dark:bg-white/[0.05]',
  card: 'rounded-[1.65rem] border border-brand/20 bg-white/95 p-2 shadow-md dark:border-white/15 dark:bg-slate-950/65',
  media_only:
    'rounded-[1.65rem] border border-slate-200/95 bg-white/95 p-2 shadow-md ring-1 ring-slate-950/[0.04] dark:border-white/15 dark:bg-slate-900/80 dark:ring-white/[0.06]',
};

export const splitHeroFontStyle = (style: SiteHeroFontStyle | undefined): { headingFont?: string; accentFont?: string } => {
  const chosen = style ?? 'modern';
  if (chosen === 'editorial') return { headingFont: 'Georgia, "Times New Roman", serif' };
  if (chosen === 'geometric') return { headingFont: '"Trebuchet MS", "Segoe UI", var(--font-sans)', accentFont: '"Trebuchet MS", "Segoe UI", var(--font-sans)' };
  if (chosen === 'humanist') return { headingFont: 'Verdana, Tahoma, var(--font-sans)', accentFont: 'Verdana, Tahoma, var(--font-sans)' };
  if (chosen === 'tech') return { accentFont: 'var(--font-mono)' };
  return { headingFont: 'var(--site-font-heading, var(--font-sans))' };
};

export const splitHeroTitleClass: Record<SiteHeroTitleSize, string> = {
  compact: 'text-[clamp(1.75rem,3vw,2.6rem)]',
  default: 'text-[clamp(2.1rem,4.1vw,3.4rem)]',
  large: 'text-[clamp(2.4rem,4.7vw,4rem)]',
  display: 'text-[clamp(2.75rem,5.4vw,4.55rem)]',
};

export const splitHeroSubtitleClass: Record<SiteHeroSubtitleSize, string> = {
  sm: 'text-sm leading-6 md:text-base',
  md: 'text-base leading-7 md:text-lg',
  lg: 'text-lg leading-7 md:text-xl',
};

export const HERO_SECONDARY_KINDS: Array<{ key: SiteHeroSecondaryKind; label: string }> = [
  { key: 'whatsapp', label: 'WhatsApp de la institución' },
  { key: 'custom', label: 'Enlace personalizado' },
];

export const HERO_SECONDARY_STYLES: Array<{ key: SiteHeroSecondaryStyle; label: string }> = [
  { key: 'whatsapp', label: 'Verde WhatsApp' },
  { key: 'outline', label: 'Contorno neutro' },
  { key: 'soft', label: 'Suave de marca' },
];

export const HERO_MEDIA_CONTROLS: Array<{ key: SiteHeroMediaControlsMode; label: string; hint: string }> = [
  { key: 'dock', label: 'Barra inferior (Dock)', hint: 'Panel redondeado debajo del video con botones de color.' },
  { key: 'overlay', label: 'Sobre multimedia', hint: 'Controles translúcidos en la parte inferior del marco.' },
  { key: 'minimal', label: 'Mínimo', hint: 'Solo flechas y puntos cuando hay más de un elemento.' },
];

export const HERO_LOGO_POSITIONS: Array<{ key: SiteHeroLogoPosition; label: string }> = [
  { key: 'top_right', label: 'Arriba derecha' },
  { key: 'top_left', label: 'Arriba izquierda' },
  { key: 'none', label: 'Oculto' },
];

export const HERO_MEDIA_RADII: Array<{ key: SiteHeroMediaRadius; label: string }> = [
  { key: 'none', label: 'Recto' },
  { key: 'sm', label: 'Suave' },
  { key: 'md', label: 'Medio' },
  { key: 'lg', label: 'Redondeado' },
  { key: 'xl', label: 'Muy redondo' },
];

export const splitHeroMediaRadiusClass: Record<SiteHeroMediaRadius, string> = {
  none: 'rounded-none',
  sm: 'rounded-lg',
  md: 'rounded-(--site-radius)',
  lg: 'rounded-3xl',
  xl: 'rounded-[2rem]',
};

// Label of the split cover's main button until dirección writes its own
export const heroCtaLabel: Record<InstitutionType, string> = { EBR: 'Matricúlate hoy', EBA: 'Matricúlate hoy', EBE: 'Matricúlate hoy', CEPRE: 'Inscríbete hoy', IEST: 'Postula hoy' };

// Where a button may lead: a full https address, a path of the site itself (never //host nor a backslash) or an anchor.
// Same rule as the API's siteHrefPattern
export const SITE_HREF = /^(https:\/\/[^\s<>"\\]+|\/|\/[^/\s<>"\\][^\s<>"\\]*|#[A-Za-z0-9_-]+)$/;
export const HTTPS_URL = /^https:\/\/[^\s<>"]+$/;
// Name of an image uploaded to a block or card (lt-edu-api keeps the file; the site relays it)
export const SITE_MEDIA_NAME = /^[0-9a-f]{32}\.(jpg|png|webp)$/;
// A block or card image is an https address or an uploaded file
export const isSectionImage = (v: string): boolean => HTTPS_URL.test(v) || SITE_MEDIA_NAME.test(v);

// The sections with every uploaded image name turned into the address the browser loads it from
export const resolveSectionImages = (sections: SiteSectionsContent, src: (file: string) => string): SiteSectionsContent => {
  const of = (v: string | undefined): string | undefined => (v && SITE_MEDIA_NAME.test(v) ? src(v) : v);
  return Object.fromEntries(
    Object.entries(sections).map(([k, sec]) => [k, typeof sec === 'object' && sec && 'items' in sec ? { ...sec, imageUrl: of(sec.imageUrl), items: sec.items.map((it) => ({ ...it, imageUrl: of(it.imageUrl) })) } : sec]),
  ) as SiteSectionsContent;
};
const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;

// Strict parser for https YouTube URLs (watch, youtu.be, shorts, embed, live); returns 11-char ID or ''.
export const extractYouTubeId = (raw: string): string => {
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== 'https:') return '';
    const host = u.hostname.toLowerCase();
    let id = '';
    if (host === 'youtu.be') {
      id = u.pathname.split('/').filter(Boolean)[0] ?? '';
    } else if (host === 'youtube.com' || host === 'www.youtube.com' || host === 'm.youtube.com' || host === 'www.youtube-nocookie.com') {
      const parts = u.pathname.split('/').filter(Boolean);
      if (parts.length === 1 && parts[0] === 'watch') id = u.searchParams.get('v') ?? '';
      else if (parts.length >= 2 && (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live')) id = parts[1];
    }
    return YOUTUBE_ID_RE.test(id) ? id : '';
  } catch {
    return '';
  }
};

export const youTubeThumbnailUrl = (id: string): string => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

export const emptySiteHero = (): SiteHeroContent => ({
  promo: { enabled: false, label: '', oldValue: '', value: '', note: '', icon: 'tag', tone: 'warm', noteStyle: 'pill' },
  primaryCta: { label: '', href: '', icon: '' },
  slides: [],
  layout: {
    align: 'left',
    titleGradient: 'asterisks',
    hideBadge: false,
    hideSubtitle: false,
    hideHighlights: false,
    highlightStyle: 'soft',
    hidePrimaryCta: false,
    titleSize: 'default',
    subtitleSize: 'md',
    fontStyle: 'modern',
    ctaSize: 'md',
    mediaPosition: 'right',
    frameStyle: 'none',
    sectionSize: 'md',
    mediaSize: 'md',
    contentOrder: [...DEFAULT_HERO_CONTENT_ORDER],
    mediaAlign: 'start',
  },
  featureLine: { enabled: false, icon: 'laptop', text: '' },
  trustLine: { enabled: false, icon: 'landmark', text: '' },
  secondaryCta: { hide: false, kind: 'whatsapp', label: '', href: '', icon: '', style: 'whatsapp' },
  media: { controlsMode: 'dock', logoPosition: 'top_right', hideCounter: false, hideCenterPlay: false, disableAutoplay: false, radius: 'md' },
});

const pickKey = <T extends string>(val: string | undefined, allowed: ReadonlyArray<{ key: T }>, fallback: T): T => (allowed.some(({ key }) => key === val) ? (val as T) : fallback);

// The stored split-cover content with every gap filled (absent before it existed, or in an older API)
export const resolveSiteHero = (
  remote:
    | {
        promo?: Partial<{ enabled: boolean; label: string; oldValue: string; value: string; note: string; icon: string; tone: string; noteStyle: string }>;
        primaryCta?: Partial<{ label: string; href: string; icon: string }>;
        slides?: Array<Partial<{ kind: string; url: string; alt: string; posterUrl: string; caption: string }>>;
        layout?: Partial<{
          align: string;
          titleGradient: string;
          hideBadge: boolean;
          hideSubtitle: boolean;
          hideHighlights: boolean;
          highlightStyle: string;
          hidePrimaryCta: boolean;
          titleSize: string;
          subtitleSize: string;
          fontStyle: string;
          ctaSize: string;
          mediaPosition: string;
          frameStyle: string;
          sectionSize: string;
          mediaSize: string;
          contentOrder: string[];
          mediaAlign: string;
        }>;
        featureLine?: Partial<{ enabled: boolean; icon: string; text: string }>;
        trustLine?: Partial<{ enabled: boolean; icon: string; text: string }>;
        secondaryCta?: Partial<{ hide: boolean; kind: string; label: string; href: string; icon: string; style: string }>;
        media?: Partial<{ controlsMode: string; logoPosition: string; hideCounter: boolean; hideCenterPlay: boolean; disableAutoplay: boolean; radius: string }>;
      }
    | undefined,
): SiteHeroContent => {
  const base = emptySiteHero();
  const promoIcon = remote?.promo?.icon && HERO_PROMO_ICONS.some(({ key }) => key === remote.promo?.icon) ? (remote.promo.icon as SiteHeroPromoIcon) : remote?.promo?.icon === '' ? '' : base.promo.icon;
  return {
    promo: {
      ...base.promo,
      ...remote?.promo,
      icon: promoIcon,
      tone: pickKey(remote?.promo?.tone, HERO_PROMO_TONES, base.promo.tone),
      noteStyle: pickKey(remote?.promo?.noteStyle, HERO_PROMO_NOTE_STYLES, base.promo.noteStyle),
    },
    primaryCta: { ...base.primaryCta, ...remote?.primaryCta },
    slides: (remote?.slides ?? [])
      .filter((s) => s.url)
      .map((s): SiteHeroSlide => {
        const yt = extractYouTubeId(s.url ?? '');
        const kind: SiteHeroSlide['kind'] = s.kind === 'youtube' || (s.kind === 'video' && yt) ? 'youtube' : s.kind === 'video' ? 'video' : 'image';
        return { kind, url: s.url ?? '', alt: s.alt ?? '', posterUrl: s.posterUrl ?? '', caption: s.caption ?? '' };
      }),
    layout: {
      ...base.layout,
      ...remote?.layout,
      align: pickKey(remote?.layout?.align, HERO_ALIGNMENTS, base.layout.align),
      titleGradient: pickKey(remote?.layout?.titleGradient, HERO_TITLE_GRADIENTS, base.layout.titleGradient),
      highlightStyle: pickKey(remote?.layout?.highlightStyle, HERO_HIGHLIGHT_STYLES, base.layout.highlightStyle),
      titleSize: pickKey(remote?.layout?.titleSize, HERO_TITLE_SIZES, base.layout.titleSize),
      subtitleSize: pickKey(remote?.layout?.subtitleSize, HERO_SUBTITLE_SIZES, base.layout.subtitleSize),
      fontStyle: pickKey(remote?.layout?.fontStyle, HERO_FONT_STYLES, base.layout.fontStyle),
      ctaSize: pickKey(remote?.layout?.ctaSize, HERO_CTA_SIZES, base.layout.ctaSize),
      mediaPosition: pickKey(remote?.layout?.mediaPosition, HERO_MEDIA_POSITIONS, base.layout.mediaPosition),
      frameStyle: pickKey(remote?.layout?.frameStyle, HERO_FRAME_STYLES, base.layout.frameStyle),
      sectionSize: pickKey(remote?.layout?.sectionSize, HERO_BLOCK_SIZES, base.layout.sectionSize),
      mediaSize: pickKey(remote?.layout?.mediaSize, HERO_BLOCK_SIZES, base.layout.mediaSize),
      contentOrder: resolveHeroContentOrder(remote?.layout?.contentOrder),
      mediaAlign: isValidHeroMediaAlign(remote?.layout?.mediaAlign) ? remote.layout.mediaAlign : base.layout.mediaAlign,
    },
    featureLine: { ...base.featureLine, ...remote?.featureLine },
    trustLine: { ...base.trustLine, ...remote?.trustLine },
    secondaryCta: {
      ...base.secondaryCta,
      ...remote?.secondaryCta,
      kind: pickKey(remote?.secondaryCta?.kind, HERO_SECONDARY_KINDS, base.secondaryCta.kind),
      style: pickKey(remote?.secondaryCta?.style, HERO_SECONDARY_STYLES, base.secondaryCta.style),
    },
    media: {
      ...base.media,
      ...remote?.media,
      controlsMode: pickKey(remote?.media?.controlsMode, HERO_MEDIA_CONTROLS, base.media.controlsMode),
      logoPosition: pickKey(remote?.media?.logoPosition, HERO_LOGO_POSITIONS, base.media.logoPosition),
      radius: isValidHeroMediaRadius(remote?.media?.radius) ? remote.media.radius : base.media.radius,
    },
  };
};

// Highlights as the site keeps them (icon empty for the ones saved before icons existed)
export const resolveHighlights = (remote: Array<{ title: string; text: string; icon?: string }> | undefined): SiteHighlight[] => (remote ?? []).map(({ title, text, icon }) => ({ title, text, icon: icon ?? '' }));

// ---------- suggested texts per kind ----------

const item = (key: string, title: string, text = ''): SiteSectionItem => ({ key, title, text });
const requirement = (title: string): SiteSectionItem => item('requirement', title);
const step = (title: string, text: string): SiteSectionItem => item('step', title, text);
const question = (title: string, text: string): SiteSectionItem => item('', title, text);
const section = (kicker: string, title: string, subtitle: string, items: SiteSectionItem[] = [], enabled = true): SiteSectionContent => ({ enabled, kicker, title, subtitle, items });

const modalities = (enabled: boolean): SiteSectionContent => section('Modalidades', 'Estudia *a tu manera*', 'Elige la forma de atención que mejor se acomode a tu tiempo.', [item('in_person', '', 'Clases en el local, con tu docente y tus compañeros.'), item('blended', '', 'Parte en el local y parte a distancia, con sesiones de asesoría.'), item('distance', '', 'Estudias desde casa con el aula virtual y sesiones en línea.')], enabled);

// What anyone finds in the platform, whatever the kind; each card draws a sample screen
const platform = (grades = 'Notas *al día*'): SiteSectionContent =>
  section('Aula virtual', 'Así es tu *aula virtual*', 'Clases, tareas, notas y asistencia en un solo lugar, desde el celular o la PC.', [
    item('class', 'Clases *en vivo*', 'Entra a tu clase y encuentra el material en el mismo lugar.'),
    item('assignments', 'Tareas *ordenadas*', 'Mira qué falta entregar y cuándo vence.'),
    item('grades', grades, 'Revisa tu avance en cada curso.'),
    item('attendance', 'Asistencia *clara*', 'Cada día registrado, sin sorpresas.'),
  ]);

const suggested: Record<InstitutionType, () => SiteSectionsContent> = {
  EBA: () => ({
    platform: platform(),
    benefits: section('Por qué elegirnos', '¿Por qué estudiar *con nosotros*?', 'Termina tus estudios sin dejar de trabajar ni de atender a tu familia.', [
      item('graduation', 'Certificado con validez oficial', 'La Educación Básica Alternativa tiene la misma validez que la educación básica regular.'),
      item('clock', 'Horarios flexibles', 'Turnos y formas de atención pensados para quienes trabajan.'),
      item('smartphone', 'Desde el celular o la PC', 'Aula virtual con material, tareas y clases en vivo.'),
      item('users', 'Acompañamiento cercano', 'Docentes y tutores que te guían hasta terminar.'),
    ]),
    modalities: modalities(true),
    structure: section('Ciclos', 'Ciclos y *grados*', 'Te ubicamos en el grado que te corresponde según tus estudios anteriores.'),
    enrollment: section('Matrícula abierta', 'Matricúlate en *cuatro pasos*', 'Lo que necesitas y cómo hacerlo.', [
      requirement('Copia de tu DNI'),
      requirement('Certificado de estudios del último grado aprobado, si lo tienes'),
      requirement('Una foto tamaño carné'),
      step('Escríbenos', 'Por WhatsApp o desde la página de contacto.'),
      step('Ubicación', 'Revisamos tus estudios anteriores para ubicarte en el grado que te corresponde.'),
      step('Matrícula', 'Presentas tus documentos y quedas registrado en tu sección.'),
      step('Acceso a la plataforma', 'Recibes tu acceso al aula virtual con tu correo.'),
    ]),
    faq: section('Dudas', 'Preguntas *frecuentes*', '¿No encuentras tu respuesta? Escríbenos.', [
      question('¿El certificado tiene validez oficial?', 'Sí. La Educación Básica Alternativa es parte del sistema educativo peruano y su certificado tiene la misma validez que el de la educación básica regular.'),
      question('¿Puedo estudiar si trabajo?', 'Sí. Ofrecemos horarios y formas de atención pensados para personas que trabajan o tienen otras responsabilidades.'),
      question('Dejé el colegio hace años, ¿puedo continuar?', 'Sí. Con tus certificados o una evaluación de ubicación te ubicamos en el grado que te corresponde.'),
      question('¿Cómo son las clases a distancia?', 'Usas el aula virtual desde el celular o la PC: material, tareas y clases en vivo con tu docente.'),
    ]),
    cta: section('', '¿Listo para *terminar tus estudios*?', 'Escríbenos y te ayudamos con tu matrícula.'),
  }),
  EBR: () => ({
    platform: platform(),
    benefits: section('Por qué elegirnos', 'Una educación *cercana*', 'Con las familias al tanto de todo.', [
      item('book', 'Formación integral', 'Aprendizajes por competencias según el Currículo Nacional.'),
      item('users', 'Familias informadas', 'Asistencia, notas y comunicados al instante en la plataforma.'),
      item('shield', 'Ambiente seguro', 'Control de ingreso y acompañamiento de tutoría.'),
      item('star', 'Docentes comprometidos', 'Un equipo que acompaña a cada estudiante.'),
    ]),
    modalities: modalities(false),
    structure: section('Niveles', 'Niveles y *grados*', 'Acompañamos a tus hijos en cada etapa.'),
    enrollment: section('Matrícula', 'Matricula a tu hijo *paso a paso*', 'Lo que necesitas y cómo hacerlo.', [
      requirement('Copia del DNI del estudiante y del apoderado'),
      requirement('Certificado de estudios o constancia de matrícula del colegio anterior'),
      requirement('Ficha de matrícula completa'),
      step('Solicita información', 'Por WhatsApp o desde la página de contacto.'),
      step('Reserva la vacante', 'Te confirmamos la vacante en el grado que corresponde.'),
      step('Matrícula', 'Presentas los documentos y firmas la ficha de matrícula.'),
      step('Acceso a la plataforma', 'El apoderado recibe su acceso para seguir notas y asistencia.'),
    ]),
    faq: section('Dudas', 'Preguntas *frecuentes*', '¿No encuentras tu respuesta? Escríbenos.', [
      question('¿Cómo veo las notas y la asistencia de mi hijo?', 'Desde la plataforma, con tu cuenta de apoderado: notas, asistencia y comunicados en un solo lugar.'),
      question('¿Quedan vacantes?', 'Escríbenos y te confirmamos las vacantes del grado que buscas.'),
      question('¿Qué necesito para un traslado?', 'La constancia de matrícula del colegio anterior y los documentos de la lista de requisitos.'),
    ]),
    cta: section('', '¿Quieres *matricular a tu hijo*?', 'Escríbenos y te contamos todo sobre la matrícula.'),
  }),
  EBE: () => ({
    platform: platform('Informes *de avance*'),
    benefits: section('Nuestra atención', 'Un plan *para cada estudiante*', 'Atención especializada con las familias como parte del equipo.', [
      item('heart', 'Atención especializada', 'Equipo docente y de terapia preparado para cada necesidad.'),
      item('star', 'Planes individuales', 'Un plan de orientación individual para cada estudiante.'),
      item('users', 'Trabajo con las familias', 'Las familias participan y siguen los avances en la plataforma.'),
      item('shield', 'Ambiente seguro y accesible', 'Espacios adaptados y acompañamiento permanente.'),
    ]),
    modalities: modalities(false),
    structure: section('Niveles', 'Niveles y *aulas*', 'Atendemos a cada estudiante según su edad y sus necesidades.'),
    enrollment: section('Matrícula', 'Así es *la matrícula*', 'Lo que necesitas y cómo hacerlo.', [
      requirement('Copia del DNI del estudiante y del apoderado'),
      requirement('Certificado o informe de discapacidad, si lo tiene'),
      requirement('Informes médicos o psicológicos previos, si los tiene'),
      step('Solicita una entrevista', 'Por WhatsApp o desde la página de contacto.'),
      step('Evaluación', 'Conocemos al estudiante y sus necesidades.'),
      step('Matrícula', 'Presentas los documentos y acordamos su plan de atención.'),
    ]),
    faq: section('Dudas', 'Preguntas *frecuentes*', '¿No encuentras tu respuesta? Escríbenos.', [question('¿Qué es el SAANEE?', 'Es el servicio de apoyo y asesoramiento que acompaña la inclusión de estudiantes con necesidades educativas especiales en colegios regulares.'), question('¿Cómo sigo el avance de mi hijo?', 'Desde la plataforma, con tu cuenta de apoderado: asistencia, informes y comunicados.')]),
    cta: section('', '¿Quieres *conocernos*?', 'Escríbenos y agendamos una entrevista.'),
  }),
  CEPRE: () => ({
    platform: platform(),
    benefits: section('Preparación', 'Prepárate para *ingresar*', 'Todo lo que necesitas para lograr tu vacante.', [
      item('award', 'Simulacros periódicos', 'Practica con exámenes tipo admisión y mide tu avance.'),
      item('star', 'Ranking y seguimiento', 'Conoce tu puesto y en qué cursos reforzar.'),
      item('video', 'Clases y material en línea', 'Repasa cuando quieras desde el aula virtual.'),
      item('book', 'Banco de preguntas', 'Preguntas para practicar por curso.'),
    ]),
    modalities: modalities(false),
    structure: section('Áreas', 'Áreas y *aulas*', 'Prepárate según la carrera a la que postulas.'),
    enrollment: section('Inscripciones abiertas', 'Inscríbete *en tres pasos*', 'Lo que necesitas y cómo hacerlo.', [requirement('Copia de tu DNI'), requirement('Una foto tamaño carné'), step('Escríbenos', 'Por WhatsApp o desde la página de contacto.'), step('Elige tu área y ciclo', 'Te ayudamos a elegir según la carrera a la que postulas.'), step('Inscripción', 'Completas tu ficha y recibes tu acceso a la plataforma.')]),
    faq: section('Dudas', 'Preguntas *frecuentes*', '¿No encuentras tu respuesta? Escríbenos.', [question('¿Cada cuánto hay simulacros?', 'Según el ciclo; los resultados y el ranking se publican en la plataforma.'), question('¿Puedo repasar las clases?', 'Sí. El material y las clases quedan en el aula virtual.')]),
    cta: section('', '¿Listo para *ingresar a la universidad*?', 'Escríbenos y te contamos los próximos ciclos.'),
  }),
  IEST: () => ({
    platform: platform(),
    benefits: section('Por qué elegirnos', 'Estudia una carrera *con futuro*', 'Formación técnica para trabajar en lo que te gusta.', [
      item('graduation', 'Formación profesional técnica', 'Programas de estudio con enfoque en el trabajo.'),
      item('calendar', 'Experiencias formativas', 'Prácticas en empresas e instituciones durante la carrera.'),
      item('smartphone', 'Aula virtual', 'Material, tareas y clases en línea.'),
      item('users', 'Docentes con experiencia', 'Profesionales que enseñan desde la práctica.'),
    ]),
    modalities: modalities(false),
    structure: section('Carreras', 'Programas *de estudio*', 'Conoce nuestras carreras y sus semestres.'),
    enrollment: section('Admisión', 'Postula *en tres pasos*', 'Lo que necesitas y cómo hacerlo.', [
      requirement('Copia de tu DNI'),
      requirement('Certificado de estudios de secundaria completa'),
      requirement('Una foto tamaño carné'),
      step('Escríbenos', 'Por WhatsApp o desde la página de contacto.'),
      step('Inscripción al proceso de admisión', 'Eliges tu programa de estudios y presentas tus documentos.'),
      step('Matrícula', 'Una vez admitido, te matriculas y recibes tu acceso a la plataforma.'),
    ]),
    faq: section('Dudas', 'Preguntas *frecuentes*', '¿No encuentras tu respuesta? Escríbenos.', [question('¿Necesito secundaria completa?', 'Sí. Para postular a un programa de estudios se requiere haber concluido la educación básica.'), question('¿Hay prácticas durante la carrera?', 'Sí. Las experiencias formativas en situaciones reales de trabajo son parte del plan de estudios.')]),
    cta: section('', '¿Listo para *estudiar una carrera*?', 'Escríbenos y te contamos sobre el próximo proceso de admisión.'),
  }),
};

// Suggested blocks of a kind: a fresh copy every time, safe to edit
export const defaultSiteSections = (type: InstitutionType): SiteSectionsContent => suggested[type]();

// One block as the API returns it (absent fields read as empty)
const fromRemote = (s: Partial<SiteSectionContent> | undefined): SiteSectionContent => ({
  enabled: s?.enabled ?? false,
  kicker: s?.kicker ?? '',
  title: s?.title ?? '',
  subtitle: s?.subtitle ?? '',
  items: (s?.items ?? []).map(({ key, title, text, imageUrl }) => ({ key, title, text, imageUrl: imageUrl ?? '' })),
  imageUrl: s?.imageUrl ?? '',
});

// The platform block came after the others: a site saved without it (no title, no cards) starts from the suggested one
const platformOf = (s: Partial<SiteSectionContent> | undefined, type: InstitutionType): SiteSectionContent => (s?.enabled || s?.title || s?.items?.length ? fromRemote(s) : defaultSiteSections(type).platform);

// The saved blocks, or the suggested ones of the kind while the institution never saved them
export const resolveSiteSections = (remote: ({ saved: boolean } & Partial<Record<SiteSectionKey, Partial<SiteSectionContent>>>) | undefined, type: InstitutionType): SiteSectionsContent =>
  remote?.saved ? { platform: platformOf(remote.platform, type), benefits: fromRemote(remote.benefits), modalities: fromRemote(remote.modalities), structure: fromRemote(remote.structure), enrollment: fromRemote(remote.enrollment), faq: fromRemote(remote.faq), cta: fromRemote(remote.cta) } : defaultSiteSections(type);

// Splits a text into plain runs and the runs marked between *asterisks* (lib/highlight-text.ts has the rules)
export const highlightRuns = parseHighlightedText;

// The text without its asterisks: for the browser tab, the menu and accessible names
export const plainTitle = stripHighlightMarkers;

const LETTER_RE = /\p{L}/u;
const ALNUM_RE = /[\p{L}\p{N}]/u;

// Enforces readable headlines matching the backend rule: rejects 5+ consecutive identical letters (e.g. "aaaaa")
// and unbroken 25+ character alphanumeric strings without spaces/hyphens/slashes that overflow hero columns.
export const validateHeroHeadlinePattern = (raw: string): string | null => {
  const s = raw.trim();
  if (!s) return null;
  const err = 'Usa palabras reales separadas por espacios (sin repetir la misma letra seguida ni cadenas largas sin espacios).';
  let prev = '';
  let run = 0;
  for (const ch of s) {
    if (LETTER_RE.test(ch)) {
      const low = ch.toLowerCase();
      if (low === prev) {
        run += 1;
        if (run >= 5) return err;
      } else {
        prev = low;
        run = 1;
      }
    } else {
      prev = '';
      run = 0;
    }
  }
  const plain = s.replace(/\*/g, '');
  for (const token of plain.split(/\s+/).filter(Boolean)) {
    if (token.startsWith('https://')) continue;
    for (const part of token.split(/[-/]/)) {
      let alnum = 0;
      for (const ch of part) if (ALNUM_RE.test(ch)) alnum += 1;
      if (alnum > 24) return err;
    }
  }
  return null;
};

// Automatically steps down oversized headings when a headline contains very long words or exceeds 75 chars
export const clampHeroTitleSize = (text: string, chosen: SiteHeroTitleSize): SiteHeroTitleSize => {
  const plain = text.replace(/\*/g, '').trim();
  if (!plain) return chosen;
  const longestWord = plain.split(/\s+/).reduce((max, w) => Math.max(max, w.length), 0);
  if (longestWord > 22) return 'compact';
  if (longestWord > 18 || plain.length > 75) {
    if (chosen === 'display' || chosen === 'large') return 'default';
  }
  return chosen;
};

// Converts a tenant Google Maps link (full URL, coordinates, place) or address/city into a safe https embed URL
export const resolveGoogleMapsEmbedUrl = ({ mapsUrl, address, city }: { mapsUrl: string; address: string; city: string }): string => {
  const raw = mapsUrl.trim();
  if (raw) {
    try {
      const u = new URL(raw);
      if (u.protocol === 'https:' && (u.hostname.includes('google.') || u.hostname === 'maps.app.goo.gl' || u.hostname === 'goo.gl')) {
        if (u.pathname.startsWith('/maps/embed') || u.searchParams.get('output') === 'embed') {
          return u.toString();
        }
        const q = u.searchParams.get('q') ?? u.searchParams.get('query');
        if (q) return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=16&output=embed`;
        const atMatch = u.pathname.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
        if (atMatch) return `https://maps.google.com/maps?q=${atMatch[1]},${atMatch[2]}&z=16&output=embed`;
        const placeMatch = u.pathname.match(/\/maps\/place\/([^/]+)/);
        if (placeMatch?.[1]) {
          return `https://maps.google.com/maps?q=${encodeURIComponent(decodeURIComponent(placeMatch[1].replace(/\+/g, ' ')))}&z=16&output=embed`;
        }
      }
    } catch {
      // fall through to address/city query
    }
  }
  const fallbackQuery = [address.trim(), city.trim()].filter(Boolean).join(', ');
  if (!fallbackQuery) return '';
  return `https://maps.google.com/maps?q=${encodeURIComponent(fallbackQuery)}&z=16&output=embed`;
};

// Complete realistic dev-only demo configuration preserving real deployed institution identity & contacts when present
export const buildDemoSiteShowcasePreset = (current: {
  displayName?: string;
  tagline?: string;
  description?: string;
  logoUrl: string;
  primaryColor: string;
  accentColor: string;
  phone?: string;
  whatsappNumber?: string;
  address?: string;
  city?: string;
  mapsUrl?: string;
  emailInfo?: string;
  emailSupport?: string;
  emailPrivacy?: string;
  type: InstitutionType;
}) => {
  const baseSections = defaultSiteSections(current.type);
  const sectionVariants = Object.fromEntries(SITE_SECTION_KEYS.map((k) => [k, SITE_VARIANTS[k][0].key])) as Record<SiteSectionKey, string>;
  return {
    displayName: current.displayName?.trim() ?? '',
    tagline: current.tagline?.trim() || 'Excelencia educativa · Inicial, Primaria y Secundaria',
    description: current.description?.trim() || 'Formación integral con acompañamiento cercano, aulas modernas y plataforma digital para familias y estudiantes.',
    logoUrl: HTTPS_URL.test(current.logoUrl) ? current.logoUrl : '',
    primaryColor: current.primaryColor || '#1d4ed8',
    accentColor: current.accentColor || '#0ea5e9',
    phone: current.phone?.trim() || '(066) 31-4820',
    whatsappNumber: current.whatsappNumber?.trim() || '51987654321',
    whatsappMessage: 'Hola, quisiera información sobre vacantes y matrícula 2026.',
    emailInfo: current.emailInfo?.trim() || 'admision@institucion.edu.pe',
    emailSupport: current.emailSupport?.trim() || 'soporte@institucion.edu.pe',
    emailPrivacy: current.emailPrivacy?.trim() || 'privacidad@institucion.edu.pe',
    address: current.address?.trim() || 'Av. Mariscal Cáceres 420, Huamanga',
    city: current.city?.trim() || 'Ayacucho, Perú',
    mapsUrl: current.mapsUrl?.trim() || 'https://maps.google.com/?q=-13.1631,-74.2236',
    heroBadge: 'ADMISIÓN 2026 · VACANTES ABIERTAS',
    heroTitle: 'Educación que *transforma* el futuro de tus hijos',
    heroSubtitle: 'Aprendizaje activo, inglés intensivo y seguimiento diario en nuestra *plataforma escolar*.\nInicial, Primaria y Secundaria en un solo campus.',
    highlights: [
      { title: '100% conectado', text: 'Notas y asistencia en vivo', icon: 'laptop' },
      { title: 'Ambiente seguro', text: 'Ingreso y tutoría continua', icon: 'shield' },
      { title: 'Respaldo oficial', text: 'Currículo Nacional MINEDU', icon: 'landmark' },
      { title: 'Docentes guía', text: 'Acompañamiento personalizado', icon: 'graduation' },
    ] satisfies SiteHighlight[],
    hero: {
      promo: { enabled: true, label: 'MATRÍCULA 2026', oldValue: 'S/ 350', value: 'S/ 250', note: 'Sin cuota de ingreso', icon: 'sparkles', tone: 'warm', noteStyle: 'pill' },
      primaryCta: { label: 'Matricúlate hoy', href: '#matricula', icon: 'graduation' },
      slides: [
        { kind: 'image', url: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1280&q=80', alt: 'Estudiantes trabajando en aula moderna', posterUrl: '', caption: 'Aulas equipadas' },
        { kind: 'image', url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1280&q=80', alt: 'Campus educativo y biblioteca escolar', posterUrl: '', caption: 'Campus institucional' },
      ],
      layout: {
        align: 'left',
        titleGradient: 'asterisks',
        hideBadge: false,
        hideSubtitle: false,
        hideHighlights: false,
        highlightStyle: 'soft',
        hidePrimaryCta: false,
        titleSize: 'default',
        subtitleSize: 'md',
        fontStyle: 'modern',
        ctaSize: 'md',
        mediaPosition: 'right',
        frameStyle: 'subtle',
        sectionSize: 'md',
        mediaSize: 'md',
        contentOrder: [...DEFAULT_HERO_CONTENT_ORDER],
        mediaAlign: 'start',
      },
      featureLine: { enabled: true, icon: 'laptop', text: 'Plataforma *ListerCore* para familias y estudiantes' },
      trustLine: { enabled: true, icon: 'landmark', text: 'Autorizado por el *Ministerio de Educación*' },
      secondaryCta: { hide: false, kind: 'whatsapp', label: 'Consultar por WhatsApp', href: '', icon: '', style: 'whatsapp' },
      media: { controlsMode: 'dock', logoPosition: 'top_right', hideCounter: false, hideCenterPlay: false, disableAutoplay: true, radius: '24px' },
    } satisfies SiteHeroContent,
    sections: {
      ...baseSections,
      modalities: { ...baseSections.modalities, enabled: true },
    } satisfies SiteSectionsContent,
    design: {
      style: 'modern',
      sectionRadius: '20px',
      order: [...SITE_ORDERED_KEYS],
      variants: { ...sectionVariants, hero: 'split_showcase', background: 'grid' },
      announcementBar: {
        enabled: true,
        items: [
          {
            ...createDefaultAnnouncementItem(),
            id: 'admision-2026',
            kind: 'cta',
            source: 'manual',
            badge: 'ADMISIÓN 2026',
            icon: 'megaphone',
            text: 'Vacantes abiertas para Inicial, Primaria y Secundaria · Separa tu entrevista hoy.',
            mobileText: 'Vacantes abiertas 2026',
            cta: { label: 'Ver pasos', href: '#matricula', openInNewTab: false, style: 'pill' },
            status: 'active',
          },
        ],
      },
      sectionStyles: {},
    } satisfies SiteDesignChoice,
  };
};
