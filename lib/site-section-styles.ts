import { contrastRatio, isHexColor, readableTextOn } from './brand';
import type { SiteSectionKey, SiteSectionResponsiveStyle, SiteSectionStyle, SiteSectionStyles } from './types';

// Visual editor of the home blocks (Configuración › Sitio web › Secciones › Editor visual, design.sectionStyles).
// Pure: catalogs for the editor, the normalizer of what the API returns, and the data attributes and CSS variables a
// block renders with (app/globals.css reads them, with media queries for the screen sizes). An empty field follows
// the site style, and a block without styles renders exactly as before: no attribute at all

export type SiteBreakpoint = 'desktop' | 'tablet' | 'mobile';

export interface StyleOption {
  key: string;
  label: string;
}

type Catalog = 'align' | 'width' | 'spacing' | 'mediaMode' | 'mediaPosition' | 'iconStyle' | 'iconShape' | 'size3' | 'imageAspect' | 'imageFit' | 'radius' | 'titleSize' | 'titleWeight' | 'background' | 'cardBackground' | 'border' | 'shadow' | 'media' | 'padding2';

// Closed values, as lt-edu-api accepts them (domain.SiteSectionStyleOptions); '' is "follow the style"
export const SECTION_STYLE_OPTIONS: Record<Catalog, StyleOption[]> = {
  align: [
    { key: 'left', label: 'Izquierda' },
    { key: 'center', label: 'Centro' },
    { key: 'right', label: 'Derecha' },
  ],
  width: [
    { key: 'narrow', label: 'Angosto' },
    { key: 'default', label: 'Normal' },
    { key: 'wide', label: 'Ancho' },
    { key: 'full', label: 'Todo el ancho' },
  ],
  spacing: [
    { key: 'compact', label: 'Compacto' },
    { key: 'normal', label: 'Normal' },
    { key: 'relaxed', label: 'Amplio' },
  ],
  mediaMode: [
    { key: 'icon', label: 'Solo ícono' },
    { key: 'image', label: 'Solo imagen' },
    { key: 'both', label: 'Ícono e imagen' },
    { key: 'none', label: 'Ninguno' },
    { key: 'hover_reveal', label: 'Revelar imagen al pasar el ratón' },
    { key: 'hover_caption', label: 'Imagen con texto al pasar el ratón' },
    { key: 'image_only', label: 'Solo imagen (cuadro limpio)' },
  ],
  mediaPosition: [
    { key: 'top', label: 'Arriba' },
    { key: 'left', label: 'Izquierda' },
    { key: 'right', label: 'Derecha' },
    { key: 'background', label: 'De fondo suave' },
    { key: 'cover_card', label: 'Fondo completo con velo' },
    { key: 'section_bg', label: 'Fondo de toda la sección' },
    { key: 'section_split', label: 'Imagen de sección lateral' },
  ],
  iconStyle: [
    { key: 'solid', label: 'Sólida' },
    { key: 'soft', label: 'Suave' },
    { key: 'outline', label: 'Contorno' },
    { key: 'gradient', label: 'Degradado' },
    { key: 'none', label: 'Sin base' },
  ],
  iconShape: [
    { key: 'square', label: 'Cuadrada' },
    { key: 'rounded', label: 'Redondeada' },
    { key: 'circle', label: 'Círculo' },
  ],
  size3: [
    { key: 'sm', label: 'Pequeño' },
    { key: 'md', label: 'Mediano' },
    { key: 'lg', label: 'Grande' },
  ],
  imageAspect: [
    { key: 'auto', label: 'Original' },
    { key: '16:9', label: '16:9' },
    { key: '4:3', label: '4:3' },
    { key: '1:1', label: 'Cuadrada' },
  ],
  imageFit: [
    { key: 'cover', label: 'Rellenar' },
    { key: 'contain', label: 'Ajustar sin recortar' },
  ],
  radius: [
    { key: 'none', label: 'Sin redondeo' },
    { key: 'sm', label: 'Poco' },
    { key: 'md', label: 'Medio' },
    { key: 'lg', label: 'Mucho' },
    { key: 'full', label: 'Máximo' },
  ],
  titleSize: [
    { key: 'sm', label: 'Pequeño' },
    { key: 'md', label: 'Mediano' },
    { key: 'lg', label: 'Grande' },
    { key: 'xl', label: 'Muy grande' },
  ],
  titleWeight: [
    { key: 'medium', label: 'Normal' },
    { key: 'semibold', label: 'Seminegrita' },
    { key: 'bold', label: 'Negrita' },
    { key: 'extrabold', label: 'Extra negrita' },
  ],
  background: [
    { key: 'surface', label: 'Superficie' },
    { key: 'alt', label: 'Tono alterno' },
    { key: 'brand', label: 'Color de marca' },
    { key: 'gradient', label: 'Degradado de marca' },
    { key: 'custom', label: 'Personalizado' },
  ],
  cardBackground: [
    { key: 'surface', label: 'Superficie' },
    { key: 'transparent', label: 'Transparente' },
    { key: 'brand_soft', label: 'Marca suave' },
    { key: 'custom', label: 'Personalizado' },
  ],
  border: [
    { key: 'none', label: 'Sin borde' },
    { key: 'thin', label: 'Fino' },
    { key: 'strong', label: 'Marcado' },
    { key: 'accent', label: 'Color de acento' },
  ],
  shadow: [
    { key: 'none', label: 'Sin sombra' },
    { key: 'sm', label: 'Suave' },
    { key: 'md', label: 'Media' },
    { key: 'lg', label: 'Fuerte' },
    { key: 'glow', label: 'Brillo de marca' },
  ],
  media: [
    { key: 'show', label: 'Mostrar' },
    { key: 'hide', label: 'Ocultar' },
  ],
  padding2: [
    { key: 'compact', label: 'Compacto' },
    { key: 'normal', label: 'Normal' },
  ],
};

type ChoiceField = Exclude<keyof SiteSectionStyle, SiteBreakpoint | ColorField>;
type ColorField = 'backgroundColor' | 'cardBackgroundColor' | 'textColor' | 'mutedColor' | 'accentColor';

// The catalog of each closed choice
export const SECTION_STYLE_FIELDS: Record<ChoiceField, Catalog> = {
  align: 'align',
  width: 'width',
  padding: 'spacing',
  gap: 'spacing',
  mediaMode: 'mediaMode',
  mediaPosition: 'mediaPosition',
  iconStyle: 'iconStyle',
  iconShape: 'iconShape',
  iconSize: 'size3',
  imageAspect: 'imageAspect',
  imageFit: 'imageFit',
  imageRadius: 'radius',
  titleSize: 'titleSize',
  titleWeight: 'titleWeight',
  subtitleSize: 'size3',
  bodySize: 'size3',
  background: 'background',
  cardBackground: 'cardBackground',
  cardRadius: 'radius',
  border: 'border',
  shadow: 'shadow',
};

const COLOR_FIELDS: ColorField[] = ['backgroundColor', 'cardBackgroundColor', 'textColor', 'mutedColor', 'accentColor'];

export const SECTION_BREAKPOINTS: Array<{ key: SiteBreakpoint; label: string; width: number; maxColumns: number }> = [
  { key: 'desktop', label: 'Escritorio', width: 1280, maxColumns: 4 },
  { key: 'tablet', label: 'Tableta', width: 820, maxColumns: 3 },
  { key: 'mobile', label: 'Móvil', width: 390, maxColumns: 2 },
];

// The blocks that take a visual style (the cover has its own editor)
export const SECTION_STYLE_KEYS: SiteSectionKey[] = ['platform', 'benefits', 'modalities', 'structure', 'enrollment', 'faq', 'cta'];

const emptyResponsive = (): SiteSectionResponsiveStyle => ({ columns: '', align: '', media: '', padding: '' });

// A block that follows the site style in everything: a fresh copy, safe to edit
export const emptySectionStyle = (): SiteSectionStyle => ({
  align: '',
  width: '',
  padding: '',
  gap: '',
  mediaMode: '',
  mediaPosition: '',
  iconStyle: '',
  iconShape: '',
  iconSize: '',
  imageAspect: '',
  imageFit: '',
  imageRadius: '',
  titleSize: '',
  titleWeight: '',
  subtitleSize: '',
  bodySize: '',
  background: '',
  backgroundColor: '',
  cardBackground: '',
  cardBackgroundColor: '',
  textColor: '',
  mutedColor: '',
  accentColor: '',
  cardRadius: '',
  border: '',
  shadow: '',
  desktop: emptyResponsive(),
  tablet: emptyResponsive(),
  mobile: emptyResponsive(),
});

const choice = (v: unknown, catalog: Catalog): string => {
  const s = typeof v === 'string' ? v.trim() : '';
  return SECTION_STYLE_OPTIONS[catalog].some(({ key }) => key === s) ? s : '';
};

const color = (v: unknown): string => {
  const s = typeof v === 'string' ? v.trim().toLowerCase() : '';
  return isHexColor(s) ? s : '';
};

const resolveResponsive = (r: Partial<SiteSectionResponsiveStyle> | undefined, maxColumns: number): SiteSectionResponsiveStyle => {
  const n = Number.parseInt(String(r?.columns ?? ''), 10);
  return {
    columns: Number.isInteger(n) && n >= 1 && n <= maxColumns && String(n) === String(r?.columns).trim() ? String(n) : '',
    align: choice(r?.align, 'align'),
    media: choice(r?.media, 'media'),
    padding: choice(r?.padding, 'padding2'),
  };
};

// One block's style with every unknown or missing value read as "follow the style" ("inherit" included)
export const resolveSectionStyle = (remote: Partial<Omit<SiteSectionStyle, SiteBreakpoint>> & Partial<Record<SiteBreakpoint, Partial<SiteSectionResponsiveStyle> | undefined>> | undefined): SiteSectionStyle => {
  const out = emptySectionStyle();
  if (!remote) return out;
  for (const [field, catalog] of Object.entries(SECTION_STYLE_FIELDS) as Array<[ChoiceField, Catalog]>) out[field] = choice(remote[field], catalog);
  for (const field of COLOR_FIELDS) out[field] = color(remote[field]);
  // A custom fill without its color follows the style; a color left over from an earlier custom fill goes away
  if (out.background === 'custom' && !out.backgroundColor) out.background = '';
  if (out.background !== 'custom') out.backgroundColor = '';
  if (out.cardBackground === 'custom' && !out.cardBackgroundColor) out.cardBackground = '';
  if (out.cardBackground !== 'custom') out.cardBackgroundColor = '';
  for (const { key, maxColumns } of SECTION_BREAKPOINTS) out[key] = resolveResponsive(remote[key], maxColumns);
  return out;
};

export const isEmptySectionStyle = (s: SiteSectionStyle | undefined): boolean => {
  if (!s) return true;
  const { desktop, tablet, mobile, ...rest } = s;
  return Object.values(rest).every((v) => !v) && [desktop, tablet, mobile].every((r) => !r || Object.values(r).every((v) => !v));
};

// The stored styles: only known blocks that change something
export const resolveSectionStyles = (remote: Record<string, Parameters<typeof resolveSectionStyle>[0]> | undefined): SiteSectionStyles => {
  const out: SiteSectionStyles = {};
  for (const key of SECTION_STYLE_KEYS) {
    const s = resolveSectionStyle(remote?.[key]);
    if (!isEmptySectionStyle(s)) out[key] = s;
  }
  return out;
};

// The block paints a fixed background (brand, gradient or a custom color) that does not change with the theme
export const hasFixedBackground = (s: SiteSectionStyle): boolean => s.background === 'brand' || s.background === 'gradient' || s.background === 'custom';

// The fixed background is dark enough for white text (brand fills always are: the theme keeps white text on them)
export const hasDarkBackground = (s: SiteSectionStyle): boolean => s.background === 'brand' || s.background === 'gradient' || (s.background === 'custom' && readableTextOn(s.backgroundColor) === '#ffffff');

export interface SectionStyleProps {
  // data-ss-* attributes, each from a closed catalog
  attrs: Record<string, string>;
  // CSS custom properties (validated #rrggbb colors and column counts)
  style: Record<string, string>;
}

const short: Record<SiteBreakpoint, string> = { desktop: 'd', tablet: 't', mobile: 'm' };

// What a block renders with; undefined while it follows the style in everything, so its markup does not change
export const sectionStyleProps = (s: SiteSectionStyle | undefined): SectionStyleProps | undefined => {
  if (!s || isEmptySectionStyle(s)) return undefined;
  const attrs: Record<string, string> = { 'data-ss': '' };
  const style: Record<string, string> = {};
  const set = (name: string, v: string): void => {
    if (v) attrs[`data-ss-${name}`] = v;
  };
  set('align', s.align);
  set('width', s.width);
  set('pad', s.padding);
  set('gap', s.gap);
  set('mmode', s.mediaMode);
  set('mpos', s.mediaPosition);
  set('icon', s.iconStyle);
  set('ishape', s.iconShape);
  set('isize', s.iconSize);
  set('iaspect', s.imageAspect === '16:9' ? '16-9' : s.imageAspect === '4:3' ? '4-3' : s.imageAspect === '1:1' ? '1-1' : s.imageAspect);
  set('ifit', s.imageFit);
  set('iradius', s.imageRadius);
  set('title', s.titleSize);
  set('weight', s.titleWeight);
  set('sub', s.subtitleSize);
  set('body', s.bodySize);
  set('bg', s.background);
  set('card', s.cardBackground);
  set('cradius', s.cardRadius);
  set('border', s.border);
  set('shadow', s.shadow);
  if (s.background === 'custom') style['--ss-bg'] = s.backgroundColor;
  if (s.cardBackground === 'custom') {
    style['--ss-card-bg'] = s.cardBackgroundColor;
    // Readable text on the card whatever the theme, unless the platform picked a text color
    style['--ss-card-fg'] = readableTextOn(s.cardBackgroundColor);
  }
  if (hasDarkBackground(s)) attrs['data-ss-dark'] = '';
  if (hasFixedBackground(s)) {
    attrs['data-ss-fixed'] = '';
    // A background that does not follow the theme carries its own readable text
    style['--ss-auto-fg'] = hasDarkBackground(s) ? '#ffffff' : '#111318';
  }
  for (const [field, name] of [
    ['textColor', 'text'],
    ['mutedColor', 'muted'],
    ['accentColor', 'accent'],
  ] as const) {
    if (s[field]) {
      attrs[`data-ss-${name}`] = '';
      style[`--ss-${name}`] = s[field];
    }
  }
  for (const { key } of SECTION_BREAKPOINTS) {
    const r = s[key];
    const p = short[key];
    if (r.columns) {
      attrs[`data-ss-${p}-cols`] = r.columns;
      style[`--ss-${p}-cols`] = r.columns;
    }
    set(`${p}-align`, r.align);
    set(`${p}-media`, r.media);
    set(`${p}-pad`, r.padding);
  }
  return { attrs, style };
};

export interface ContrastWarning {
  field: ColorField;
  ratio: number;
  message: string;
}

// WCAG AA asks 4.5:1 for normal text
export const MIN_CONTRAST = 4.5;

// Custom text colors that read badly on the block background: its custom color, the brand color (brand fills and
// gradients, when known) or white for a background that follows the style (light theme; on the dark theme those
// colors are not applied, see globals.css). Cards are left out: their text keeps the theme colors, or the readable one
// of a custom card fill
export const sectionContrastWarnings = (s: SiteSectionStyle, brandColor = ''): ContrastWarning[] => {
  const brandFill = s.background === 'brand' || s.background === 'gradient';
  const bg = s.background === 'custom' ? s.backgroundColor : brandFill ? (isHexColor(brandColor) ? brandColor : '') : '#ffffff';
  const out: ContrastWarning[] = [];
  const check = (field: ColorField, fg: string, against: string, where: string): void => {
    if (!fg || !against) return;
    const ratio = contrastRatio(fg, against);
    if (ratio < MIN_CONTRAST) out.push({ field, ratio, message: `${where}: contraste ${ratio.toFixed(1)}:1 (mínimo recomendado ${MIN_CONTRAST}:1).` });
  };
  check('textColor', s.textColor, bg, 'Texto principal sobre el fondo de la sección');
  check('mutedColor', s.mutedColor, bg, 'Texto secundario sobre el fondo de la sección');
  return out;
};
