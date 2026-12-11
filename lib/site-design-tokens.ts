import { contrastRatio, ensureContrast, isHexColor, luminanceOf, readableTextOn, shadeColor } from './brand';
import type {
  SiteColorTokens,
  SiteCustomizationLevel,
  SiteDesignTokens,
  SiteSpacingTokens,
  SiteSurfaceTokens,
  SiteTypographyTokens,
} from './types';

// Extended Design System (design.tokens) and panel customization levels (design.customizationLevel).
// Pure functions only: maps closed catalogs and #rrggbb colors to scoped CSS under [data-site-public].

export interface TokenOption {
  key: string;
  label: string;
  hint?: string;
}

export const SITE_CUSTOMIZATION_LEVELS: Array<{ key: SiteCustomizationLevel; label: string; badge: string; hint: string }> = [
  { key: 'basic', label: 'Básico', badge: 'Nivel 1', hint: 'Colores del tema y opciones esenciales. Ideal para empezar.' },
  { key: 'intermediate', label: 'Intermedio', badge: 'Nivel 2', hint: 'Incluye estilo general, variantes de secciones, tipografía base y espaciado.' },
  { key: 'advanced', label: 'Avanzado', badge: 'Nivel 3', hint: 'Control total: paleta completa, tipografía fina, grillas, sombras, animaciones y estilo de cada sección.' },
];

export const SITE_COLOR_TOKEN_FIELDS: Array<{ key: keyof SiteColorTokens; label: string; hint: string; darkModeNote?: string }> = [
  { key: 'secondary', label: 'Secundario', hint: 'Botones secundarios y etiquetas suaves.', darkModeNote: 'Se aclara en oscuro si es muy oscuro.' },
  { key: 'background', label: 'Fondo', hint: 'Fondo principal de la página pública (solo modo claro).' },
  { key: 'surface', label: 'Superficie', hint: 'Fondo de tarjetas y bloques alternos (solo modo claro).' },
  { key: 'textPrimary', label: 'Texto principal', hint: 'Títulos y párrafos principales (solo modo claro).' },
  { key: 'textSecondary', label: 'Texto secundario', hint: 'Subtítulos y descripciones (solo modo claro).' },
  { key: 'border', label: 'Bordes', hint: 'Líneas divisoras y bordes de tarjetas (solo modo claro).' },
  { key: 'success', label: 'Éxito', hint: 'Indicadores y estados positivos.' },
  { key: 'warning', label: 'Advertencia', hint: 'Avisos preventivos y alertas suaves.' },
  { key: 'error', label: 'Error', hint: 'Estados de error o validación crítica.' },
  { key: 'heroText', label: 'Texto de portada', hint: 'Título y subtítulo de la portada en ambos modos (p. ej. #ffffff para blanco). Vacío: se elige solo para que contraste.' },
];

export const TOKEN_TYPOGRAPHY_OPTIONS = {
  fontFamily: [
    { key: 'modern', label: 'Moderno (Sans)' },
    { key: 'editorial', label: 'Editorial (Serif)' },
    { key: 'geometric', label: 'Geométrico' },
    { key: 'humanist', label: 'Humanista' },
    { key: 'tech', label: 'Técnico (Mono en acentos)' },
  ],
  headingScale: [
    { key: 'compact', label: 'Compacta' },
    { key: 'default', label: 'Estándar' },
    { key: 'large', label: 'Grande' },
    { key: 'display', label: 'Display' },
  ],
  bodyScale: [
    { key: 'sm', label: 'Pequeño' },
    { key: 'md', label: 'Normal' },
    { key: 'lg', label: 'Grande' },
  ],
  headingWeight: [
    { key: 'medium', label: 'Medio (500)' },
    { key: 'semibold', label: 'Seminegrita (600)' },
    { key: 'bold', label: 'Negrita (700)' },
    { key: 'extrabold', label: 'Extra negrita (800)' },
  ],
  lineHeight: [
    { key: 'tight', label: 'Compacto (1.45)' },
    { key: 'normal', label: 'Normal' },
    { key: 'relaxed', label: 'Amplio (1.8)' },
  ],
  letterSpacing: [
    { key: 'tight', label: 'Ajustado (-0.02em)' },
    { key: 'normal', label: 'Normal' },
    { key: 'wide', label: 'Abierto (0.01em)' },
  ],
  textAlign: [
    { key: 'left', label: 'Izquierda' },
    { key: 'center', label: 'Centrado' },
  ],
} as const satisfies Record<keyof SiteTypographyTokens, TokenOption[]>;

const SCALE_3: TokenOption[] = [
  { key: 'compact', label: 'Compacto' },
  { key: 'normal', label: 'Normal' },
  { key: 'relaxed', label: 'Amplio' },
];

export const TOKEN_SPACING_OPTIONS = {
  paddingScale: SCALE_3,
  marginScale: SCALE_3,
  gapScale: SCALE_3,
  containerPadding: SCALE_3,
  sectionSpacing: [
    { key: 'compact', label: 'Compacto' },
    { key: 'normal', label: 'Normal' },
    { key: 'relaxed', label: 'Amplio' },
    { key: 'spacious', label: 'Muy amplio' },
  ],
  containerWidth: [
    { key: 'narrow', label: 'Angosto (64rem)' },
    { key: 'default', label: 'Estándar (80rem)' },
    { key: 'wide', label: 'Ancho (90rem)' },
    { key: 'full', label: 'Completo (100%)' },
  ],
} as const satisfies Record<keyof SiteSpacingTokens, TokenOption[]>;

export const TOKEN_SURFACE_OPTIONS = {
  shadow: [
    { key: 'none', label: 'Sin sombra' },
    { key: 'soft', label: 'Suave' },
    { key: 'medium', label: 'Media' },
    { key: 'strong', label: 'Marcada' },
  ],
  gridDensity: [
    { key: 'standard', label: 'Estándar' },
    { key: 'compact', label: 'Densa (hasta 4 col.)' },
    { key: 'wide', label: 'Amplia (máx. 2 col.)' },
  ],
  zIndexStrategy: [
    { key: 'default', label: 'Estándar' },
    { key: 'elevated', label: 'Elevada al foco' },
  ],
  transitionStyle: [
    { key: 'none', label: 'Sin transición' },
    { key: 'subtle', label: 'Sutil' },
    { key: 'smooth', label: 'Fluida' },
    { key: 'snappy', label: 'Ágil' },
  ],
  animationDuration: [
    { key: 'instant', label: 'Instantánea (0ms)' },
    { key: 'fast', label: 'Rápida (150ms)' },
    { key: 'normal', label: 'Normal' },
    { key: 'slow', label: 'Lenta (500ms)' },
  ],
} as const satisfies Record<keyof SiteSurfaceTokens, TokenOption[]>;

const FONT_STACKS: Record<string, { heading: string; body?: string }> = {
  modern: { heading: 'var(--font-sans)' },
  editorial: { heading: 'Georgia, "Times New Roman", serif' },
  geometric: { heading: '"Trebuchet MS", "Segoe UI", var(--font-sans)', body: '"Trebuchet MS", "Segoe UI", var(--font-sans)' },
  humanist: { heading: 'Verdana, Tahoma, var(--font-sans)', body: 'Verdana, Tahoma, var(--font-sans)' },
  tech: { heading: 'var(--font-mono)' },
};

const HEADING_SCALE_CSS: Record<string, { title: string; heroFactor: string }> = {
  compact: { title: 'clamp(1.6rem,2.6vw,2.1rem)', heroFactor: 'clamp(2.1rem,3.8vw,3rem)' },
  large: { title: 'clamp(2.1rem,3.6vw,3rem)', heroFactor: 'clamp(2.75rem,5vw,4.25rem)' },
  display: { title: 'clamp(2.4rem,4.4vw,3.6rem)', heroFactor: 'clamp(3rem,5.8vw,4.75rem)' },
};

const BODY_SCALE_CSS: Record<string, string> = { sm: '0.875rem', lg: '1.125rem' };
const HEADING_WEIGHT_CSS: Record<string, string> = { medium: '500', semibold: '600', bold: '700', extrabold: '800' };
const LINE_HEIGHT_CSS: Record<string, string> = { tight: '1.45', relaxed: '1.8' };
const LETTER_SPACING_CSS: Record<string, string> = { tight: '-0.02em', wide: '0.01em' };

const PADDING_SCALE_CSS: Record<string, string> = { compact: '1rem', relaxed: '2rem' };
const MARGIN_SCALE_CSS: Record<string, string> = { compact: '2rem', relaxed: '4rem' };
const GAP_SCALE_CSS: Record<string, string> = { compact: '0.75rem', relaxed: '2rem' };
const SECTION_SPACING_CSS: Record<string, { mobile: string; desktop: string }> = {
  compact: { mobile: '3.5rem', desktop: '5rem' },
  relaxed: { mobile: '6rem', desktop: '8.5rem' },
  spacious: { mobile: '7rem', desktop: '10rem' },
};
const CONTAINER_WIDTH_CSS: Record<string, string> = { narrow: '64rem', wide: '90rem', full: 'none' };
const CONTAINER_PADDING_CSS: Record<string, { mobile: string; desktop: string }> = {
  compact: { mobile: '1rem', desktop: '1rem' },
  relaxed: { mobile: '2.5rem', desktop: '3rem' },
};

const SHADOW_CSS: Record<string, string> = {
  none: 'none',
  soft: '0 8px 24px -18px rgb(15 23 42 / 0.35)',
  medium: '0 18px 40px -28px rgb(15 23 42 / 0.45)',
  strong: '0 24px 60px -28px rgb(15 23 42 / 0.6)',
};
const TRANSITION_EASE_CSS: Record<string, string> = {
  none: 'linear',
  subtle: 'ease-out',
  smooth: 'cubic-bezier(0.22, 1, 0.36, 1)',
  snappy: 'cubic-bezier(0.2, 0.9, 0.3, 1.1)',
};
const ANIMATION_DURATION_CSS: Record<string, string> = { instant: '0ms', fast: '150ms', slow: '500ms' };

const LEVEL_KEYS = new Set<string>(SITE_CUSTOMIZATION_LEVELS.map((l) => l.key));

export const resolveCustomizationLevel = (raw?: string | null): SiteCustomizationLevel => {
  const clean = (raw ?? '').trim().toLowerCase();
  return LEVEL_KEYS.has(clean) ? (clean as SiteCustomizationLevel) : 'advanced';
};

const pickOption = (raw: unknown, allowed: readonly TokenOption[]): string | undefined => {
  if (typeof raw !== 'string') return undefined;
  const clean = raw.trim().toLowerCase();
  if (!clean || clean === 'inherit') return undefined;
  return allowed.some((o) => o.key === clean) ? clean : undefined;
};

const pickHex = (raw: unknown): string | undefined => {
  if (typeof raw !== 'string') return undefined;
  const clean = raw.trim().toLowerCase();
  return isHexColor(clean) ? clean : undefined;
};

const compact = <T extends object>(obj: T): T | undefined => {
  const entries = Object.entries(obj).filter(([, v]) => v !== undefined && v !== '');
  return entries.length > 0 ? (Object.fromEntries(entries) as T) : undefined;
};

export const resolveDesignTokens = (raw?: Partial<SiteDesignTokens> | null): SiteDesignTokens | undefined => {
  if (!raw || typeof raw !== 'object') return undefined;

  const colors = raw.colors
    ? compact<SiteColorTokens>({
        secondary: pickHex(raw.colors.secondary),
        background: pickHex(raw.colors.background),
        surface: pickHex(raw.colors.surface),
        textPrimary: pickHex(raw.colors.textPrimary),
        textSecondary: pickHex(raw.colors.textSecondary),
        border: pickHex(raw.colors.border),
        success: pickHex(raw.colors.success),
        warning: pickHex(raw.colors.warning),
        error: pickHex(raw.colors.error),
        heroText: pickHex(raw.colors.heroText),
      })
    : undefined;

  const typography = raw.typography
    ? compact<SiteTypographyTokens>({
        fontFamily: pickOption(raw.typography.fontFamily, TOKEN_TYPOGRAPHY_OPTIONS.fontFamily),
        headingScale: pickOption(raw.typography.headingScale, TOKEN_TYPOGRAPHY_OPTIONS.headingScale),
        bodyScale: pickOption(raw.typography.bodyScale, TOKEN_TYPOGRAPHY_OPTIONS.bodyScale),
        headingWeight: pickOption(raw.typography.headingWeight, TOKEN_TYPOGRAPHY_OPTIONS.headingWeight),
        lineHeight: pickOption(raw.typography.lineHeight, TOKEN_TYPOGRAPHY_OPTIONS.lineHeight),
        letterSpacing: pickOption(raw.typography.letterSpacing, TOKEN_TYPOGRAPHY_OPTIONS.letterSpacing),
        textAlign: pickOption(raw.typography.textAlign, TOKEN_TYPOGRAPHY_OPTIONS.textAlign),
      })
    : undefined;

  const spacing = raw.spacing
    ? compact<SiteSpacingTokens>({
        paddingScale: pickOption(raw.spacing.paddingScale, TOKEN_SPACING_OPTIONS.paddingScale),
        marginScale: pickOption(raw.spacing.marginScale, TOKEN_SPACING_OPTIONS.marginScale),
        gapScale: pickOption(raw.spacing.gapScale, TOKEN_SPACING_OPTIONS.gapScale),
        sectionSpacing: pickOption(raw.spacing.sectionSpacing, TOKEN_SPACING_OPTIONS.sectionSpacing),
        containerWidth: pickOption(raw.spacing.containerWidth, TOKEN_SPACING_OPTIONS.containerWidth),
        containerPadding: pickOption(raw.spacing.containerPadding, TOKEN_SPACING_OPTIONS.containerPadding),
      })
    : undefined;

  const surface = raw.surface
    ? compact<SiteSurfaceTokens>({
        shadow: pickOption(raw.surface.shadow, TOKEN_SURFACE_OPTIONS.shadow),
        gridDensity: pickOption(raw.surface.gridDensity, TOKEN_SURFACE_OPTIONS.gridDensity),
        zIndexStrategy: pickOption(raw.surface.zIndexStrategy, TOKEN_SURFACE_OPTIONS.zIndexStrategy),
        transitionStyle: pickOption(raw.surface.transitionStyle, TOKEN_SURFACE_OPTIONS.transitionStyle),
        animationDuration: pickOption(raw.surface.animationDuration, TOKEN_SURFACE_OPTIONS.animationDuration),
      })
    : undefined;

  return compact<SiteDesignTokens>({ colors, typography, spacing, surface });
};

export const hasAnyDesignTokens = (tokens?: SiteDesignTokens): boolean => Boolean(resolveDesignTokens(tokens));

export const countHiddenActiveTokens = (tokens: SiteDesignTokens | undefined, level: SiteCustomizationLevel): number => {
  const clean = resolveDesignTokens(tokens);
  if (!clean || level === 'advanced') return 0;

  const countObj = (obj?: object): number => (obj ? Object.values(obj).filter(Boolean).length : 0);
  if (level === 'basic') {
    return countObj(clean.colors) + countObj(clean.typography) + countObj(clean.spacing) + countObj(clean.surface);
  }

  // intermediate hides 7.1 (colors), 7.2 advanced fields, 7.3 advanced fields, and all 7.4 (surface)
  let hidden = countObj(clean.colors) + countObj(clean.surface);
  if (clean.typography) {
    for (const k of ['headingWeight', 'lineHeight', 'letterSpacing', 'textAlign'] as const) {
      if (clean.typography[k]) hidden++;
    }
  }
  if (clean.spacing) {
    for (const k of ['paddingScale', 'marginScale', 'containerPadding'] as const) {
      if (clean.spacing[k]) hidden++;
    }
  }
  return hidden;
};

const SCOPE = '[data-site-public],[data-site-public] [data-site-style]';
const LIGHT_SCOPE = 'html:not(.dark) [data-site-public],html:not(.dark) [data-site-public] [data-site-style]';
const DARK_SCOPE = 'html.dark [data-site-public],html.dark [data-site-public] [data-site-style]';

const formatVars = (vars: Record<string, string>): string =>
  Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';');

// Light-scheme blocks drawn on the surface color (cards, alternate bands, the panels of the hero), where the texts
// must read on the surface and not on the page background
const SURFACE_ISLANDS = 'html:not(.dark) [data-site-public] :is(.bg-surface,.bg-card,.bg-muted,.site-card)';

// Platform defaults of the light scheme when a brand palette is active (brandThemeCss)
const LIGHT_DEFAULTS = { background: '#ffffff', surface: '#f5f6f9', foreground: '#1c1f27', muted: '#5f6677' };

// Text variables tuned for contrast (WCAG AA 4.5:1), for the page background and for the surface islands. Only what
// the tokens touch is emitted: a site with no colors keeps the plain theme. The chosen colors are kept when they
// already read; otherwise ensureContrast moves them the least it can (same hue, lighter or darker)
export const smartContrastVars = (c: SiteColorTokens, brandColor?: string): { page: Record<string, string>; surface: Record<string, string> } => {
  const page: Record<string, string> = {};
  const surface: Record<string, string> = {};
  const pageBg = c.background ?? LIGHT_DEFAULTS.background;
  const surfaceBg = c.surface ?? LIGHT_DEFAULTS.surface;
  const fg = c.textPrimary ?? LIGHT_DEFAULTS.foreground;
  const muted = c.textSecondary ?? LIGHT_DEFAULTS.muted;
  const brand = brandColor && isHexColor(brandColor) ? brandColor : undefined;

  // The chosen color when it reads; else the platform's own text (dark on light, white on dark) when that reads;
  // else the chosen hue nudged just enough. Main texts snap to a clean tone, secondary ones keep their tint
  const mainText = (bg: string): string =>
    contrastRatio(fg, bg) >= 4.5 ? fg : contrastRatio(LIGHT_DEFAULTS.foreground, bg) >= 4.5 ? LIGHT_DEFAULTS.foreground : readableTextOn(bg);
  const secondaryText = (bg: string): string =>
    contrastRatio(muted, bg) >= 4.5 ? muted : contrastRatio(LIGHT_DEFAULTS.muted, bg) >= 4.5 ? LIGHT_DEFAULTS.muted : ensureContrast(muted, bg);

  if (c.textPrimary || c.background) {
    const onPage = mainText(pageBg);
    page['--foreground'] = onPage;
    page['--popover-foreground'] = onPage;
  }
  if (c.textSecondary || c.background) page['--muted-foreground'] = secondaryText(pageBg);
  if (c.textPrimary || c.surface) page['--card-foreground'] = mainText(surfaceBg);
  // Brand titles, active links and *marked* words on the page background
  if (brand && c.background) {
    const brandOnPage = ensureContrast(brand, pageBg);
    if (brandOnPage !== brand) page['--brand'] = brandOnPage;
  }

  // Islands only when the page and its surfaces ask for different texts (e.g. white text on a navy page, white cards)
  const pageFg = page['--foreground'] ?? fg;
  if (contrastRatio(pageFg, surfaceBg) < 4.5) {
    const surfaceFg = mainText(surfaceBg);
    surface['--foreground'] = surfaceFg;
    surface['--card-foreground'] = surfaceFg;
    surface['--muted-foreground'] = secondaryText(surfaceBg);
    if (brand) surface['--brand'] = ensureContrast(brand, surfaceBg);
  }
  return { page, surface };
};

export const siteTokensCss = (tokens?: SiteDesignTokens, brandColor?: string): string => {
  const clean = resolveDesignTokens(tokens);
  if (!clean) return '';

  const chunks: string[] = [];
  const lightVars: Record<string, string> = {};
  const darkVars: Record<string, string> = {};
  const sharedVars: Record<string, string> = {};

  // 7.1 Colors
  const c = clean.colors;
  if (c) {
    if (c.background) lightVars['--background'] = c.background;
    if (c.surface) {
      lightVars['--surface'] = c.surface;
      lightVars['--card'] = c.surface;
      lightVars['--muted'] = c.surface;
    }
    // Smart contrast: each text color is tuned against what it actually sits on, so a site can pick any background
    // (a navy page, white cards) without its texts, brand titles or controls vanishing into it
    const tuned = smartContrastVars(c, brandColor);
    Object.assign(lightVars, tuned.page);
    if (Object.keys(tuned.surface).length > 0) chunks.push(`${SURFACE_ISLANDS}{${formatVars(tuned.surface)}}`);
    // Hero title and subtitle color, in both schemes (e.g. full white over the cover photo)
    if (c.heroText) sharedVars['--site-hero-text'] = c.heroText;
    if (c.border) {
      lightVars['--border'] = c.border;
      lightVars['--site-card-border'] = c.border;
    }

    if (c.secondary) {
      lightVars['--secondary'] = c.secondary;
      lightVars['--secondary-foreground'] = readableTextOn(c.secondary);
      const darkSec = luminanceOf(c.secondary) < 0.12 ? shadeColor(c.secondary, 0.35) : c.secondary;
      darkVars['--secondary'] = darkSec;
      darkVars['--secondary-foreground'] = readableTextOn(darkSec);
    }
    if (c.success) {
      lightVars['--success'] = c.success;
      darkVars['--success'] = luminanceOf(c.success) < 0.12 ? shadeColor(c.success, 0.35) : c.success;
    }
    if (c.warning) {
      lightVars['--warning'] = c.warning;
      darkVars['--warning'] = luminanceOf(c.warning) < 0.12 ? shadeColor(c.warning, 0.35) : c.warning;
    }
    if (c.error) {
      lightVars['--destructive'] = c.error;
      darkVars['--destructive'] = luminanceOf(c.error) < 0.12 ? shadeColor(c.error, 0.35) : c.error;
    }
  }

  // 7.2 Typography
  const t = clean.typography;
  if (t) {
    if (t.fontFamily && FONT_STACKS[t.fontFamily]) {
      const stack = FONT_STACKS[t.fontFamily];
      sharedVars['--site-font-heading'] = stack.heading;
      if (stack.body) {
        sharedVars['--site-font-body'] = stack.body;
        chunks.push(`${SCOPE}{font-family:var(--site-font-body)}`);
      }
      chunks.push(`[data-site-public] :is(h1,h2,h3,.site-title){font-family:var(--site-font-heading)}`);
    }
    if (t.headingScale && HEADING_SCALE_CSS[t.headingScale]) {
      const hs = HEADING_SCALE_CSS[t.headingScale];
      chunks.push(`[data-site-public] .site-title{font-size:${hs.title}}`);
      chunks.push(`[data-site-public] [data-hero-cover] h1,[data-site-public] [data-hero-vivid] h1{font-size:${hs.heroFactor}}`);
    }
    if (t.bodyScale && BODY_SCALE_CSS[t.bodyScale]) {
      chunks.push(`[data-site-public] .site-section :is(p,li,dd){font-size:${BODY_SCALE_CSS[t.bodyScale]}}`);
    }
    if (t.headingWeight && HEADING_WEIGHT_CSS[t.headingWeight]) {
      chunks.push(`[data-site-public] :is(h1,h2,h3,.site-title){font-weight:${HEADING_WEIGHT_CSS[t.headingWeight]}}`);
    }
    if (t.lineHeight && LINE_HEIGHT_CSS[t.lineHeight]) {
      chunks.push(`[data-site-public] .site-section :is(p,li,dd){line-height:${LINE_HEIGHT_CSS[t.lineHeight]}}`);
    }
    if (t.letterSpacing && LETTER_SPACING_CSS[t.letterSpacing]) {
      chunks.push(`[data-site-public] :is(h1,h2,h3,.site-title){letter-spacing:${LETTER_SPACING_CSS[t.letterSpacing]}}`);
    }
    if (t.textAlign === 'left' || t.textAlign === 'center') {
      const margin = t.textAlign === 'center' ? 'margin-inline:auto' : 'margin-inline:0';
      chunks.push(`[data-site-public] .site-heading{text-align:${t.textAlign};${margin}}`);
    }
  }

  // 7.3 Spacing
  const sp = clean.spacing;
  if (sp) {
    if (sp.paddingScale && PADDING_SCALE_CSS[sp.paddingScale]) {
      chunks.push(`[data-site-public] .site-card{padding:${PADDING_SCALE_CSS[sp.paddingScale]}}`);
    }
    if (sp.marginScale && MARGIN_SCALE_CSS[sp.marginScale]) {
      chunks.push(`[data-site-public] .site-heading{margin-block-end:${MARGIN_SCALE_CSS[sp.marginScale]}}`);
    }
    if (sp.gapScale && GAP_SCALE_CSS[sp.gapScale]) {
      sharedVars['--site-gap'] = GAP_SCALE_CSS[sp.gapScale];
    }
    if (sp.sectionSpacing && SECTION_SPACING_CSS[sp.sectionSpacing]) {
      const ss = SECTION_SPACING_CSS[sp.sectionSpacing];
      chunks.push(`[data-site-public] .site-section .site-container{padding-block:${ss.mobile}}`);
      chunks.push(`@media (min-width:768px){[data-site-public] .site-section .site-container{padding-block:${ss.desktop}}}`);
    }
    if (sp.containerWidth && CONTAINER_WIDTH_CSS[sp.containerWidth]) {
      chunks.push(`[data-site-public] .site-container{max-width:${CONTAINER_WIDTH_CSS[sp.containerWidth]}}`);
    }
    if (sp.containerPadding && CONTAINER_PADDING_CSS[sp.containerPadding]) {
      const cp = CONTAINER_PADDING_CSS[sp.containerPadding];
      chunks.push(`[data-site-public] .site-container{padding-inline:${cp.mobile}}`);
      chunks.push(`@media (min-width:768px){[data-site-public] .site-container{padding-inline:${cp.desktop}}}`);
    }
  }

  // 7.4 Surface, grids & motion
  const sf = clean.surface;
  if (sf) {
    if (sf.shadow && SHADOW_CSS[sf.shadow]) {
      sharedVars['--site-shadow'] = SHADOW_CSS[sf.shadow];
    }
    if (sf.gridDensity === 'compact') {
      chunks.push(`@media (min-width:1024px){[data-site-public] .site-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}`);
    } else if (sf.gridDensity === 'wide') {
      chunks.push(`@media (min-width:1024px){[data-site-public] .site-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}`);
    }
    if (sf.zIndexStrategy === 'elevated') {
      chunks.push(`[data-site-public] .site-card{position:relative}[data-site-public] .site-card:is(:hover,:focus-within){z-index:2}`);
    }
    const motionVars: Record<string, string> = {};
    if (sf.transitionStyle && TRANSITION_EASE_CSS[sf.transitionStyle]) {
      motionVars['--site-ease'] = TRANSITION_EASE_CSS[sf.transitionStyle];
    }
    if (sf.animationDuration && ANIMATION_DURATION_CSS[sf.animationDuration]) {
      motionVars['--site-duration'] = ANIMATION_DURATION_CSS[sf.animationDuration];
    }
    if (Object.keys(motionVars).length > 0) {
      const durationDecl = motionVars['--site-duration'] ? `transition-duration:var(--site-duration);` : '';
      const easeDecl = motionVars['--site-ease'] ? `transition-timing-function:var(--site-ease);` : '';
      chunks.push(
        `@media (prefers-reduced-motion:no-preference){${SCOPE}{${formatVars(motionVars)}}[data-site-public] :is(.site-card,[data-reveal],a,button){${durationDecl}${easeDecl}}}`,
      );
    }
  }

  if (Object.keys(sharedVars).length > 0) chunks.unshift(`${SCOPE}{${formatVars(sharedVars)}}`);
  if (Object.keys(lightVars).length > 0) chunks.unshift(`${LIGHT_SCOPE}{${formatVars(lightVars)}}`);
  if (Object.keys(darkVars).length > 0) chunks.unshift(`${DARK_SCOPE}{${formatVars(darkVars)}}`);

  return chunks.join('');
};

export interface TokenContrastWarning {
  pair: string;
  ratio: number;
  required: number;
  message: string;
}

export const tokenContrastWarnings = (
  tokens: SiteDesignTokens | undefined,
  scheme: 'light' | 'dark',
  hasBrandPalette: boolean,
): TokenContrastWarning[] => {
  const c = resolveDesignTokens(tokens)?.colors;
  if (!c) return [];

  const warnings: TokenContrastWarning[] = [];

  if (scheme === 'light') {
    const bg = c.background ?? '#ffffff';
    const surf = c.surface ?? (hasBrandPalette ? '#f5f6f9' : '#f8f5f2');
    const fg = c.textPrimary ?? (hasBrandPalette ? '#1c1f27' : '#2b211b');
    const muted = c.textSecondary ?? (hasBrandPalette ? '#5f6677' : '#75685e');

    if (c.textPrimary || c.background) {
      const r = contrastRatio(fg, bg);
      if (r < 4.5) warnings.push({ pair: 'Texto principal / Fondo', ratio: r, required: 4.5, message: `Contraste ${r.toFixed(2)}:1 (mínimo recomendado 4.5:1).` });
    }
    if (c.textPrimary || c.surface) {
      const r = contrastRatio(fg, surf);
      if (r < 4.5) warnings.push({ pair: 'Texto principal / Superficie', ratio: r, required: 4.5, message: `Contraste ${r.toFixed(2)}:1 (mínimo recomendado 4.5:1).` });
    }
    if (c.textSecondary || c.background) {
      const r = contrastRatio(muted, bg);
      if (r < 4.5) warnings.push({ pair: 'Texto secundario / Fondo', ratio: r, required: 4.5, message: `Contraste ${r.toFixed(2)}:1 (mínimo recomendado 4.5:1).` });
    }
  }

  const refBg = scheme === 'dark' ? '#111319' : (c.background ?? '#ffffff');
  for (const [key, label] of [
    ['success', 'Éxito'],
    ['warning', 'Advertencia'],
    ['error', 'Error'],
  ] as const) {
    const val = c[key];
    if (!val) continue;
    const effective = scheme === 'dark' && luminanceOf(val) < 0.12 ? shadeColor(val, 0.35) : val;
    const r = contrastRatio(effective, refBg);
    if (r < 3) {
      warnings.push({ pair: `${label} / Fondo (${scheme === 'dark' ? 'oscuro' : 'claro'})`, ratio: r, required: 3, message: `Contraste ${r.toFixed(2)}:1 (mínimo recomendado 3.0:1).` });
    }
  }

  return warnings;
};

export const designTokensErrors = (tokens?: SiteDesignTokens, level?: string): Record<string, string> => {
  const errors: Record<string, string> = {};
  if (level && !LEVEL_KEYS.has(level.trim().toLowerCase())) {
    errors['design.customizationLevel'] = 'Elige un nivel de personalización válido.';
  }
  if (tokens?.colors) {
    for (const val of Object.values(tokens.colors)) {
      if (typeof val === 'string' && val.trim() !== '' && !isHexColor(val.trim())) {
        errors['design.tokens.colors'] = 'Los colores del Design System deben usar formato #rrggbb.';
        break;
      }
    }
  }
  return errors;
};
