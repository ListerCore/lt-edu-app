// $$Gradient$$ marks of the site texts (Configuración › Sitio web): besides the *asterisks* (brand color), dirección can
// wrap words in double dollars to paint them with a gold (or other) gradient, as letters or inside a shape.
//
//   $$Matrícula abierta$$                → the site's default look (Diseño › Dorados y degradados; gold letters if unset)
//   $$caja: Matrícula abierta$$          → a box, in the default color and direction
//   $$rombo aurora desc: ¡Nuevo!$$       → slanted box, violet→pink→blue, descending diagonal
//
// The options before the colon are optional; each word must be a known palette, shape or direction (any order). When
// one is not, the whole content is text in the default look, so "$$Nota: llegar temprano$$" stays a plain mark.
// Options a mark leaves out take the site-wide defaults (design.gradientMarks). Everything is drawn by CSS classes that
// gradientMarksCss() generates from closed catalogs and validated #rrggbb colors only, so it is safe to inline in <style>
// and the same defaults reach the public site and every preview at once. Pure functions, no React.

export type GradientPalette = 'oro' | 'plata' | 'bronce' | 'fuego' | 'oceano' | 'aurora' | 'marca' | 'propio';
export type GradientShape = 'texto' | 'caja' | 'pildora' | 'rombo' | 'marco' | 'subrayado';
export type GradientDirection = 'horizontal' | 'vertical' | 'desc' | 'asc' | 'radial';

export interface GradientStyle {
  palette: GradientPalette;
  shape: GradientShape;
  direction: GradientDirection;
}

// What one mark names; what it leaves out follows the site-wide defaults
export type GradientMarkOptions = Partial<GradientStyle>;

// Site-wide defaults (design.gradientMarks, same fields as the API's SiteGradientMarks). Empty strings read as the
// built-in defaults; customFrom/Via/To are the #rrggbb stops of the "propio" palette
export interface SiteGradientMarks {
  palette: string;
  shape: string;
  direction: string;
  customFrom: string;
  customVia: string;
  customTo: string;
}

export const DEFAULT_GRADIENT_STYLE: GradientStyle = { palette: 'oro', shape: 'texto', direction: 'horizontal' };

export const GRADIENT_PALETTE_KEYS: GradientPalette[] = ['oro', 'plata', 'bronce', 'fuego', 'oceano', 'aurora', 'marca', 'propio'];
export const GRADIENT_SHAPE_KEYS: GradientShape[] = ['texto', 'caja', 'pildora', 'rombo', 'marco', 'subrayado'];
export const GRADIENT_DIRECTION_KEYS: GradientDirection[] = ['horizontal', 'vertical', 'desc', 'asc', 'radial'];

// Stops per palette. light: letters on light backgrounds (each stop ≥ 4.5:1 on white); dark: letters on dark
// backgrounds and brand bands (≥ 4.5:1 on SURFACE_DARK); box: fill of the shapes, whose ink is picked by contrast below.
// lib/gradient-text.test.ts checks every ratio, so a new palette cannot ship unreadable.
export interface PaletteStops {
  light: string[];
  dark: string[];
  box: string[];
}

type FixedPalette = Exclude<GradientPalette, 'marca' | 'propio'>;

export const GRADIENT_PALETTES: Record<FixedPalette, PaletteStops> = {
  oro: { light: ['#7a5410', '#a16207', '#7c5a0a'], dark: ['#fde68a', '#f5c542', '#fff3c4'], box: ['#fbe7a1', '#e0b743', '#c9971c'] },
  plata: { light: ['#374151', '#4b5563', '#1f2937'], dark: ['#f3f4f6', '#cbd5e1', '#ffffff'], box: ['#f8fafc', '#cbd5e1', '#94a3b8'] },
  bronce: { light: ['#7c2d12', '#9a3412', '#78350f'], dark: ['#fed7aa', '#fdba74', '#ffe4c7'], box: ['#fcd9b6', '#e7a26a', '#c2763d'] },
  fuego: { light: ['#b91c1c', '#c2410c', '#9f1239'], dark: ['#fca5a5', '#fdba74', '#fda4af'], box: ['#b91c1c', '#c2410c', '#9f1239'] },
  oceano: { light: ['#1d4ed8', '#0e7490', '#0f766e'], dark: ['#93c5fd', '#67e8f9', '#5eead4'], box: ['#1d4ed8', '#0e7490', '#0f766e'] },
  aurora: { light: ['#6d28d9', '#be185d', '#1d4ed8'], dark: ['#c4b5fd', '#f9a8d4', '#93c5fd'], box: ['#6d28d9', '#be185d', '#1d4ed8'] },
};

// Inks a shape may use, and the dark surface the bright stops are checked against
export const INK_LIGHT = '#ffffff';
export const INK_DARK = '#111827';
export const SURFACE_DARK = '#0b1220';
// WCAG AA for body text
export const AA = 4.5;

// Spanish words dirección may type (without accents after normalizing), mapped to the canonical option
const PALETTE_WORDS: Record<string, GradientPalette> = {
  oro: 'oro', dorado: 'oro', dorada: 'oro',
  plata: 'plata', plateado: 'plata', plateada: 'plata',
  bronce: 'bronce', cobre: 'bronce',
  fuego: 'fuego', rojo: 'fuego', atardecer: 'fuego',
  oceano: 'oceano', mar: 'oceano', azul: 'oceano',
  aurora: 'aurora', violeta: 'aurora', arcoiris: 'aurora',
  marca: 'marca',
  propio: 'propio', propia: 'propio', personalizado: 'propio', institucional: 'propio',
};
const SHAPE_WORDS: Record<string, GradientShape> = {
  texto: 'texto', letras: 'texto',
  caja: 'caja', cuadro: 'caja', cuadrado: 'caja', recuadro: 'caja',
  pildora: 'pildora', etiqueta: 'pildora', redondo: 'pildora',
  rombo: 'rombo', inclinado: 'rombo',
  marco: 'marco', borde: 'marco',
  subrayado: 'subrayado', resaltador: 'subrayado',
};
const DIRECTION_WORDS: Record<string, GradientDirection> = {
  horizontal: 'horizontal',
  vertical: 'vertical',
  desc: 'desc', descendente: 'desc', diagonal: 'desc',
  asc: 'asc', ascendente: 'asc',
  radial: 'radial', circular: 'radial', centro: 'radial',
};

// Lower case without accents, so "Píldora" and "OCÉANO" match
const normalize = (word: string): string => word.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

// Options before the colon: letters separated by spaces, commas, dots or hyphens
const OPTIONS = /^([\p{L}\s,.-]+):\s*(\S[\s\S]*)$/u;

// Reads "caja oro desc: texto" into the options it names; none when a word is unknown (then the whole content is text)
export const parseGradientContent = (content: string): { text: string; options: GradientMarkOptions } => {
  const m = OPTIONS.exec(content);
  if (!m) return { text: content, options: {} };
  const options: GradientMarkOptions = {};
  for (const raw of m[1].split(/[\s,.-]+/).filter(Boolean)) {
    const word = normalize(raw);
    if (PALETTE_WORDS[word]) options.palette = PALETTE_WORDS[word];
    else if (SHAPE_WORDS[word]) options.shape = SHAPE_WORDS[word];
    else if (DIRECTION_WORDS[word]) options.direction = DIRECTION_WORDS[word];
    else return { text: content, options: {} };
  }
  return { text: m[2], options };
};

// ---------- colors ----------

const HEX = /^#[0-9a-f]{6}$/i;
export const isGradientHex = (value: string): boolean => HEX.test(value.trim());

// WCAG 2.x relative luminance and contrast ratio of two #rrggbb colors
const channels = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const luminance = (hex: string): number => {
  const [r, g, b] = channels(hex).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrastRatio = (a: string, b: string): number => {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

// Mixes a color toward another by t (0..1)
const mix = (hex: string, toward: string, t: number): string => {
  const [a, b] = [channels(hex), channels(toward)];
  return `#${a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
};

// The closest tone of a color that reaches AA on a background: darkened toward black or lightened toward white in small
// steps. This keeps the hue the institution picked while making its letters readable
export const readableTone = (hex: string, background: string): string => {
  const toward = luminance(background) > 0.5 ? '#000000' : '#ffffff';
  for (let t = 0; t <= 1; t += 0.05) {
    const c = mix(hex, toward, t);
    if (contrastRatio(c, background) >= AA) return c;
  }
  return toward;
};

// The ink whose worst contrast across all the stops of a fill is the highest: the text stays readable over the whole box
export const inkFor = (stops: string[]): string => {
  const worst = (ink: string): number => Math.min(...stops.map((s) => contrastRatio(ink, s)));
  return worst(INK_DARK) >= worst(INK_LIGHT) ? INK_DARK : INK_LIGHT;
};

// The validated stops of the institution's own palette, or undefined while it has no first and last color
export const customStopsOf = (marks: SiteGradientMarks | undefined): string[] | undefined => {
  if (!marks || !isGradientHex(marks.customFrom) || !isGradientHex(marks.customTo)) return undefined;
  return [marks.customFrom, ...(isGradientHex(marks.customVia) ? [marks.customVia] : []), marks.customTo].map((c) => c.trim().toLowerCase());
};

// The own palette: the raw stops fill the shapes; the letters use the nearest readable tone of each one
export const customPalette = (stops: string[]): PaletteStops => ({ light: stops.map((s) => readableTone(s, '#ffffff')), dark: stops.map((s) => readableTone(s, SURFACE_DARK)), box: stops });

// Stops of a palette given the site's settings; "propio" without colors falls back to gold, "marca" has none (CSS vars)
export const paletteStops = (palette: GradientPalette, marks?: SiteGradientMarks): PaletteStops | undefined => {
  if (palette === 'marca') return undefined;
  if (palette === 'propio') {
    const stops = customStopsOf(marks);
    return stops ? customPalette(stops) : GRADIENT_PALETTES.oro;
  }
  return GRADIENT_PALETTES[palette];
};

// ---------- site-wide defaults ----------

const pick = <K extends string>(value: string | undefined, keys: K[], fallback: K): K => (keys.includes(value as K) ? (value as K) : fallback);

// The defaults a mark falls back to; "propio" without its colors reads as gold
export const resolveGradientDefaults = (marks: SiteGradientMarks | undefined): GradientStyle => {
  const palette = pick(marks?.palette, GRADIENT_PALETTE_KEYS, DEFAULT_GRADIENT_STYLE.palette);
  return {
    palette: palette === 'propio' && !customStopsOf(marks) ? DEFAULT_GRADIENT_STYLE.palette : palette,
    shape: pick(marks?.shape, GRADIENT_SHAPE_KEYS, DEFAULT_GRADIENT_STYLE.shape),
    direction: pick(marks?.direction, GRADIENT_DIRECTION_KEYS, DEFAULT_GRADIENT_STYLE.direction),
  };
};

// The stored settings, cleaned: unknown options and malformed colors become empty; undefined while never configured
export const resolveGradientMarks = (remote: Partial<SiteGradientMarks> | undefined): SiteGradientMarks | undefined => {
  if (!remote) return undefined;
  const hex = (v: string | undefined): string => (v && isGradientHex(v) ? v.trim().toLowerCase() : '');
  const known = <K extends string>(v: string | undefined, keys: K[]): string => (keys.includes(v as K) ? (v as string) : '');
  return {
    palette: known(remote.palette, GRADIENT_PALETTE_KEYS),
    shape: known(remote.shape, GRADIENT_SHAPE_KEYS),
    direction: known(remote.direction, GRADIENT_DIRECTION_KEYS),
    customFrom: hex(remote.customFrom),
    customVia: hex(remote.customVia),
    customTo: hex(remote.customTo),
  };
};

// The save-time error of the settings, or undefined (the API checks the same)
export const gradientMarksError = (marks: SiteGradientMarks | undefined): string | undefined => {
  if (!marks) return undefined;
  if ([marks.customFrom, marks.customVia, marks.customTo].some((c) => c.trim() && !isGradientHex(c))) return 'Los colores del degradado propio deben usar el formato #rrggbb.';
  if (marks.palette === 'propio' && !customStopsOf(marks)) return 'El degradado propio necesita al menos el color inicial y el final.';
  return undefined;
};

// Worst contrast of a full style, for the editor's readout: letters against white and the dark surface, or the shape's
// ink against its fill. null when the text keeps its own color (marco, subrayado) or the colors are the brand's (marca)
export const gradientContrast = ({ palette, shape }: GradientStyle, marks?: SiteGradientMarks): Array<{ label: string; ratio: number }> | null => {
  const p = paletteStops(palette, marks);
  if (!p || shape === 'marco' || shape === 'subrayado') return null;
  const worst = (stops: string[], against: string): number => Math.min(...stops.map((s) => contrastRatio(s, against)));
  if (shape === 'texto') return [{ label: 'Letras en fondo claro', ratio: worst(p.light, '#ffffff') }, { label: 'Letras en fondo oscuro', ratio: worst(p.dark, SURFACE_DARK) }];
  return [{ label: 'Letra sobre el relleno', ratio: worst(p.box, inkFor(p.box)) }];
};

// ---------- CSS ----------

// Class of each option on a mark's span; "d" is the site-wide default
export const gradientMarkClasses = (options: GradientMarkOptions, onDark: boolean): string =>
  ['gm', `gm-p-${options.palette ?? 'd'}`, `gm-s-${options.shape ?? 'd'}`, `gm-a-${options.direction ?? 'd'}`, onDark ? 'gm-on-dark' : ''].filter(Boolean).join(' ');

const DIRECTION_FN: Record<GradientDirection, (stops: string) => string> = {
  horizontal: (s) => `linear-gradient(90deg,${s})`,
  vertical: (s) => `linear-gradient(180deg,${s})`,
  desc: (s) => `linear-gradient(135deg,${s})`,
  asc: (s) => `linear-gradient(45deg,${s})`,
  radial: (s) => `radial-gradient(circle at center,${s})`,
};

// Declarations of each shape: letters clip the gradient; boxes fill it under the picked ink; marco draws only the border
// and subrayado a bar under the letters, so those two keep the paragraph's own color (and contrast)
// Every shape first resets what any other shape sets: the default class (gm-s-d) can be styled by two stylesheets at
// once (the saved one in the layout and a preview's draft), and a later one must not inherit the earlier's clipping
const RESET =
  'display:inline;padding:0;border:0;border-image:none;border-radius:0;clip-path:none;-webkit-background-clip:border-box;background-clip:border-box;background-repeat:repeat;background-size:auto;background-position:0 0;color:inherit;-webkit-text-fill-color:currentColor;';
const BOX = `${RESET}background-image:var(--gm-box);color:var(--gm-ink);-webkit-text-fill-color:var(--gm-ink);`;
const SHAPE_CSS: Record<GradientShape, string> = {
  texto: `${RESET}background-image:var(--gm-light);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;`,
  caja: `${BOX}padding:.05em .4em;border-radius:.25em;`,
  pildora: `${BOX}padding:.05em .6em;border-radius:999px;`,
  rombo: `${BOX}display:inline-block;padding:.05em .85em;clip-path:polygon(.45em 0,100% 0,calc(100% - .45em) 100%,0 100%);`,
  marco: `${RESET}background-image:none;padding:0 .4em;border:2px solid;border-image:var(--gm-box) 1;`,
  subrayado: `${RESET}background-image:var(--gm-box);background-repeat:no-repeat;background-size:100% .2em;background-position:0 100%;padding-bottom:.08em;`,
};

// The variables of a palette: stop lists for letters on light/dark, the fill and its ink
const paletteVars = (palette: GradientPalette, marks?: SiteGradientMarks): string => {
  const p = paletteStops(palette, marks);
  // The institution's own brand colors, with white ink as on its bands
  if (!p) return '--gm-l:var(--brand),var(--brand-vivid);--gm-k:var(--brand-vivid),var(--brand);--gm-b:var(--brand),var(--brand-vivid);--gm-ink:#ffffff;';
  return `--gm-l:${p.light.join(',')};--gm-k:${p.dark.join(',')};--gm-b:${p.box.join(',')};--gm-ink:${inkFor(p.box)};`;
};

// The whole stylesheet of the marks with the site's defaults; scope prefixes every rule (an editor preview passes its
// own attribute so its draft settings win inside it without touching the rest of the page)
export const gradientMarksCss = (marks: SiteGradientMarks | undefined, scope = ''): string => {
  const d = resolveGradientDefaults(marks);
  const at = (cls: string): string => `${scope ? `${scope} ` : ''}.${cls}`;
  // A rule for an option, also matching the default class when the option is the default
  const rule = (prefix: string, key: string, isDefault: boolean, body: string): string => `${at(`${prefix}-${key}`)}${isDefault ? `,${at(`${prefix}-d`)}` : ''}{${body}}`;
  const out: string[] = [`${at('gm')}{font-weight:700;-webkit-box-decoration-break:clone;box-decoration-break:clone}`];
  for (const p of GRADIENT_PALETTE_KEYS) out.push(rule('gm-p', p, p === d.palette, paletteVars(p, marks)));
  for (const a of GRADIENT_DIRECTION_KEYS) {
    const fn = DIRECTION_FN[a];
    out.push(rule('gm-a', a, a === d.direction, `--gm-light:${fn('var(--gm-l)')};--gm-dark:${fn('var(--gm-k)')};--gm-box:${fn('var(--gm-b)')};`));
  }
  for (const s of GRADIENT_SHAPE_KEYS) out.push(rule('gm-s', s, s === d.shape, SHAPE_CSS[s]));
  // Letters on a dark scheme or a dark band take the bright stops. :where() keeps this rule at a shape rule's weight, so
  // a later stylesheet (a preview's draft) that turns the default into a box is not overridden by the dark letters
  const letters = [`gm-s-texto`, ...(d.shape === 'texto' ? ['gm-s-d'] : [])];
  const darkSel = letters.flatMap((c) => [`:where(.dark) ${at(c)}`, `${at(c)}:where(.gm-on-dark)`]).join(',');
  out.push(`${darkSel}{background-image:var(--gm-dark)}`);
  return out.join('\n');
};

// ---------- editor ----------

export const GRADIENT_PALETTE_OPTIONS: Array<{ key: GradientPalette; label: string }> = [
  { key: 'oro', label: 'Oro' },
  { key: 'plata', label: 'Plata' },
  { key: 'bronce', label: 'Bronce' },
  { key: 'fuego', label: 'Fuego' },
  { key: 'oceano', label: 'Océano' },
  { key: 'aurora', label: 'Aurora' },
  { key: 'marca', label: 'Marca' },
  { key: 'propio', label: 'Propio' },
];
export const GRADIENT_SHAPE_OPTIONS: Array<{ key: GradientShape; label: string }> = [
  { key: 'texto', label: 'Letras' },
  { key: 'caja', label: 'Cuadro' },
  { key: 'pildora', label: 'Píldora' },
  { key: 'rombo', label: 'Rombo' },
  { key: 'marco', label: 'Marco' },
  { key: 'subrayado', label: 'Subrayado' },
];
export const GRADIENT_DIRECTION_OPTIONS: Array<{ key: GradientDirection; label: string }> = [
  { key: 'horizontal', label: 'Horizontal' },
  { key: 'vertical', label: 'Vertical' },
  { key: 'desc', label: 'Descendente' },
  { key: 'asc', label: 'Ascendente' },
  { key: 'radial', label: 'Radial' },
];

// Swatch of a palette for the editor chips
export const paletteSwatch = (palette: GradientPalette, marks?: SiteGradientMarks): string => {
  const p = paletteStops(palette, marks);
  return p ? `linear-gradient(90deg,${p.box.join(',')})` : 'linear-gradient(90deg,var(--brand),var(--brand-vivid))';
};

// The mark to type for some options and a text: options left out follow the site defaults, so "$$texto$$" when none
export const buildGradientMark = (text: string, options: GradientMarkOptions): string => {
  const words = [options.shape, options.palette, options.direction].filter(Boolean);
  const body = text.trim() || 'texto';
  return words.length ? `$$${words.join(' ')}: ${body}$$` : `$$${body}$$`;
};
