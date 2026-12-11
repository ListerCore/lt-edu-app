import { gradientMarksCss } from './gradient-text';
import { siteHeaderCss } from './site-about';
import { siteTokensCss } from './site-design-tokens';
import type { SiteBrand } from './types';

// Brand helpers shared by the server (theme style, metadata) and the client (logos). Pure functions: no I/O

const HEX = /^#[0-9a-f]{6}$/i;

type Rgb = [number, number, number];

const toRgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const toHex = (rgb: Rgb): string => `#${rgb.map((c) => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, '0')).join('')}`;
// Moves a color toward white (amount > 0) or black (amount < 0); amount in [-1, 1]
const shade = (hex: string, amount: number): string => {
  const target = amount > 0 ? 255 : 0;
  return toHex(toRgb(hex).map((c) => c + (target - c) * Math.abs(amount)) as Rgb);
};
const alpha = (hex: string, a: number): string => `rgb(${toRgb(hex).join(' ')} / ${a})`;
// Relative luminance (WCAG), to pick readable text on a brand-colored button
const luminance = (hex: string): number => {
  const [r, g, b] = toRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const onColor = (hex: string): string => (luminance(hex) > 0.45 ? '#111318' : '#ffffff');

export const shadeColor = (hex: string, amount: number): string => (HEX.test(hex) ? shade(hex, amount) : hex);
export const luminanceOf = (hex: string): number => (HEX.test(hex) ? luminance(hex) : 0);

export const isHexColor = (value: string): boolean => HEX.test(value);

// WCAG 2.1 contrast ratio between two #rrggbb colors; returns 1 when either is invalid
export const contrastRatio = (fgHex: string, bgHex: string): number => {
  if (!HEX.test(fgHex) || !HEX.test(bgHex)) return 1;
  const l1 = luminance(fgHex);
  const l2 = luminance(bgHex);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

// Best readable #111318 or #ffffff foreground on a #rrggbb background
export const readableTextOn = (bgHex: string): string => (HEX.test(bgHex) ? onColor(bgHex) : '#ffffff');

// The closest tone of fgHex that reaches `min` contrast on bgHex: it keeps the hue and walks it toward white (on dark
// backgrounds) or black (on light ones) only as far as needed, so a navy brand on a navy page becomes a light blue and
// not plain white. Already readable colors come back unchanged; invalid input comes back as it is
export const ensureContrast = (fgHex: string, bgHex: string, min = 4.5): string => {
  if (!HEX.test(fgHex) || !HEX.test(bgHex)) return fgHex;
  if (contrastRatio(fgHex, bgHex) >= min) return fgHex.toLowerCase();
  const direction = luminance(bgHex) > 0.18 ? -1 : 1;
  for (let step = 1; step <= 20; step++) {
    const candidate = shade(fgHex, direction * step * 0.05);
    if (contrastRatio(candidate, bgHex) >= min) return candidate;
  }
  return onColor(bgHex);
};

// Theme variables of a brand, for both color schemes. The platform palette (globals.css) is warm to go with its
// orange; a brand of its own gets cool neutral surfaces instead, so a blue or green brand does not sit on brown.
// Appends global public design tokens when configured; returns '' when neither primaryColor nor tokens are set
export const brandThemeCss = (brand: SiteBrand | undefined): string => {
  // Design tokens plus the button colors of the header (design.header), both scoped to the public site
  // The $$gradient$$ marks always get their stylesheet (closed catalogs + validated colors), with the site's defaults
  // The brand color goes along so the tokens can re-tune it when the page background they set would swallow it
  const brandColor = brand && isHexColor(brand.primaryColor) ? brand.primaryColor.toLowerCase() : undefined;
  const tokensCss = siteTokensCss(brand?.design?.tokens, brandColor) + siteHeaderCss(brand?.design?.header, shadeColor, readableTextOn) + gradientMarksCss(brand?.design?.gradientMarks);
  if (!brand || !isHexColor(brand.primaryColor)) return tokensCss;
  const primary = brand.primaryColor.toLowerCase();
  const accent = isHexColor(brand.accentColor) ? brand.accentColor.toLowerCase() : shade(primary, 0.35);
  // In the dark scheme the brand text and rings need a lighter tone to stay readable
  const primaryDark = luminance(primary) < 0.12 ? shade(primary, 0.45) : primary;
  const accentDark = luminance(accent) < 0.12 ? shade(accent, 0.4) : accent;
  const light = {
    '--primary': primary,
    '--primary-foreground': onColor(primary),
    '--ring': accent,
    '--brand': primary,
    '--brand-foreground': onColor(primary),
    '--brand-vivid': accent,
    '--brand-solid': primary,
    '--brand-solid-hover': shade(primary, -0.12),
    '--brand-soft': alpha(accent, 0.14),
    '--chart-1': accent,
    '--sidebar-primary': primary,
    '--sidebar-primary-foreground': onColor(primary),
    '--sidebar-ring': accent,
    '--hero-name': `linear-gradient(124deg, ${primary} 30%, ${accent})`,
    '--hero-glow': `linear-gradient(-45deg, ${shade(accent, 0.6)} 50%, ${accent} 50%)`,
    '--foreground': '#1c1f27',
    '--surface': '#f5f6f9',
    '--card': '#f5f6f9',
    '--card-foreground': '#1c1f27',
    '--popover-foreground': '#1c1f27',
    '--secondary': '#eceef3',
    '--secondary-foreground': '#1c1f27',
    '--muted': '#f5f6f9',
    '--muted-foreground': '#5f6677',
    '--accent': alpha(primary, 0.08),
    '--accent-foreground': '#1c1f27',
    '--border': '#e3e6ec',
    '--input': '#c9ceda',
    '--sidebar': '#f5f6f9',
    '--sidebar-foreground': '#1c1f27',
    '--sidebar-accent': '#eceef3',
    '--sidebar-accent-foreground': '#1c1f27',
    '--sidebar-border': '#e3e6ec',
  };
  const dark = {
    '--primary': primary,
    '--primary-foreground': onColor(primary),
    '--ring': primaryDark,
    '--brand': primaryDark,
    '--brand-foreground': onColor(primary),
    '--brand-vivid': accentDark,
    '--brand-solid': primary,
    '--brand-solid-hover': shade(primary, 0.12),
    '--brand-soft': alpha(accentDark, 0.18),
    '--chart-1': primaryDark,
    '--sidebar-primary': primary,
    '--sidebar-primary-foreground': onColor(primary),
    '--sidebar-ring': primaryDark,
    '--hero-name': `linear-gradient(124deg, ${primaryDark} 30%, ${shade(accentDark, 0.25)})`,
    '--hero-glow': `linear-gradient(-45deg, ${shade(accentDark, 0.3)} 50%, ${accentDark} 50%)`,
    '--background': '#111319',
    '--foreground': '#e6e8ef',
    '--surface': '#181b23',
    '--card': '#181b23',
    '--card-foreground': '#e6e8ef',
    '--popover': '#181b23',
    '--popover-foreground': '#e6e8ef',
    '--secondary': '#242833',
    '--secondary-foreground': '#e6e8ef',
    '--muted': '#0d0f14',
    '--muted-foreground': '#9aa1b3',
    '--accent': alpha(primaryDark, 0.16),
    '--accent-foreground': '#e6e8ef',
    '--border': '#272b36',
    '--input': '#3a404e',
    '--sidebar': '#0d0f14',
    '--sidebar-foreground': '#e6e8ef',
    '--sidebar-accent': '#242833',
    '--sidebar-accent-foreground': '#e6e8ef',
    '--sidebar-border': '#272b36',
  };
  const block = (vars: Record<string, string>): string =>
    Object.entries(vars)
      .map(([k, v]) => `${k}:${v}`)
      .join(';');
  // html:root and html.dark outrank globals.css's :root and .dark whatever order the stylesheets load in
  return `html:root{${block(light)}}html.dark{${block(dark)}}${tokensCss}`;
};

// Cloudinary serves any size of an uploaded image by putting transformations after /upload/. A logo asked at the size
// it is shown keeps the account's bandwidth small (its plan has a monthly limit). Other hosts are returned as they are
export const cloudinarySized = (url: string, width: number, height = width, fit: 'pad' | 'fill' = 'pad'): string => {
  const match = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/.exec(url);
  if (!match) return url;
  const background = fit === 'pad' ? ',b_transparent' : '';
  return `${match[1]}c_${fit},w_${width},h_${height}${background},f_auto,q_auto/${match[2]}`;
};

// The cover image at a width for screens, cropped by the browser (object-cover); no height so it keeps its ratio
export const cloudinaryWidth = (url: string, width: number): string => {
  const match = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/.exec(url);
  return match ? `${match[1]}c_limit,w_${width},f_auto,q_auto/${match[2]}` : url;
};

// Path the browser loads a site's cover from: the relay of app/api/files/sites/[slug]/hero/[file]
export const siteHeroPath = (institution: string, file: string): string => `/api/files/sites/${encodeURIComponent(institution)}/hero/${encodeURIComponent(file)}`;

// Same for an image uploaded to a home block or card: app/api/files/sites/[slug]/media/[file]
export const siteMediaPath = (institution: string, file: string): string => `/api/files/sites/${encodeURIComponent(institution)}/media/${encodeURIComponent(file)}`;

// Same for its cover video: app/api/files/sites/[slug]/video/[file]
export const siteVideoPath = (institution: string, file: string): string => `/api/files/sites/${encodeURIComponent(institution)}/video/${encodeURIComponent(file)}`;
