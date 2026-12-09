import type { CSSProperties } from 'react';

// Home pop-up (Configuración › Sitio web › Anuncios, design.popup): how the modal of the featured announcements looks.
// Its content always comes from the public announcements within their validity window (Comunicados). A site that
// never configured it has no popup at all and the modal keeps its original look and layout

export type SitePopupVariant = 'auto' | 'info' | 'flyer' | 'split' | 'urgent' | 'promo';
export type SitePopupBorderWidth = 'none' | 'thin' | 'medium' | 'thick';
export type SitePopupBorderStyle = 'solid' | 'dashed' | 'double';
export type SitePopupBackdropMode = 'none' | 'dim' | 'blur' | 'blur_dim';

// What one announcement is drawn as: a template, or the original layout ("classic")
export type SitePopupLayout = 'classic' | Exclude<SitePopupVariant, 'auto'>;

// Same shape as the gRPC SitePopupStyle, so the form sends it as is
export interface SitePopupStyleChoice {
  variant: SitePopupVariant;
  borderRadius: number;
  borderWidth: SitePopupBorderWidth;
  borderStyle: SitePopupBorderStyle;
  // #rrggbb, or empty for the theme's border
  borderColor: string;
  backdropMode: SitePopupBackdropMode;
  backdropBlurAmount: number;
  // #rrggbb, or empty for black
  backdropTintColor: string;
  backdropOpacity: number;
}

// Same limits as lt-edu-api (domain.MaxSitePopup*)
export const SITE_POPUP_LIMITS = { radius: 40, blur: 24, opacity: 90 } as const;

// The look the modal had before it was configurable: rounded 12 px, thin border, light blur with a 10 % black tint
export const DEFAULT_SITE_POPUP_STYLE: SitePopupStyleChoice = {
  variant: 'auto',
  borderRadius: 12,
  borderWidth: 'thin',
  borderStyle: 'solid',
  borderColor: '',
  backdropMode: 'blur_dim',
  backdropBlurAmount: 4,
  backdropTintColor: '',
  backdropOpacity: 10,
};

export const SITE_POPUP_VARIANTS: Array<{ key: SitePopupVariant; label: string; hint: string }> = [
  { key: 'auto', label: 'Automático', hint: 'El diseño de siempre (imagen arriba y texto); los avisos urgentes usan la plantilla de alerta.' },
  { key: 'info', label: 'Aviso informativo', hint: 'Solo texto con el ícono del tipo de publicación. Compacto y directo.' },
  { key: 'flyer', label: 'Flyer con botón', hint: 'La imagen es la protagonista (afiches, flyers); el texto queda mínimo.' },
  { key: 'split', label: 'Imagen + texto', hint: 'Imagen a la izquierda y comunicado a la derecha; en celulares se apilan.' },
  { key: 'urgent', label: 'Alerta urgente', hint: 'Franja de alerta, título grande y botón destacado para avisos que requieren acción.' },
  { key: 'promo', label: 'Promoción / evento', hint: 'Imagen con la fecha límite resaltada encima, ideal para matrículas y eventos.' },
];

export const SITE_POPUP_BORDER_WIDTHS: Array<{ key: SitePopupBorderWidth; label: string; px: number }> = [
  { key: 'none', label: 'Sin borde', px: 0 },
  { key: 'thin', label: 'Fino', px: 1 },
  { key: 'medium', label: 'Medio', px: 2 },
  { key: 'thick', label: 'Grueso', px: 4 },
];

export const SITE_POPUP_BORDER_STYLES: Array<{ key: SitePopupBorderStyle; label: string }> = [
  { key: 'solid', label: 'Continuo' },
  { key: 'dashed', label: 'Discontinuo' },
  { key: 'double', label: 'Doble' },
];

export const SITE_POPUP_BACKDROP_MODES: Array<{ key: SitePopupBackdropMode; label: string; hint: string }> = [
  { key: 'none', label: 'Sin efecto', hint: 'La página se ve nítida detrás del anuncio.' },
  { key: 'dim', label: 'Oscurecer', hint: 'Un velo de color (gris o el que elijas) sobre la página.' },
  { key: 'blur', label: 'Desenfoque', hint: 'Efecto esmerilado (frosted) sin oscurecer.' },
  { key: 'blur_dim', label: 'Desenfoque + velo', hint: 'Ambos efectos combinados, como hasta ahora.' },
];

const HEX = /^#[0-9a-f]{6}$/i;
const clamp = (value: unknown, max: number, fallback: number): number => (typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(0, Math.round(value))) : fallback);
const pick = <T extends string>(value: unknown, catalog: Array<{ key: T }>, fallback: T): T => (catalog.some(({ key }) => key === value) ? (value as T) : fallback);
const hex = (value: unknown): string => (typeof value === 'string' && HEX.test(value.trim()) ? value.trim().toLowerCase() : '');

// The stored popup with every gap filled; undefined when the site never configured it (original look)
export const resolveSitePopupStyle = (remote: Partial<Record<keyof SitePopupStyleChoice, unknown>> | null | undefined): SitePopupStyleChoice | undefined => {
  if (!remote) return undefined;
  const d = DEFAULT_SITE_POPUP_STYLE;
  return {
    variant: pick(remote.variant, SITE_POPUP_VARIANTS, d.variant),
    borderRadius: clamp(remote.borderRadius, SITE_POPUP_LIMITS.radius, d.borderRadius),
    borderWidth: pick(remote.borderWidth, SITE_POPUP_BORDER_WIDTHS, d.borderWidth),
    borderStyle: pick(remote.borderStyle, SITE_POPUP_BORDER_STYLES, d.borderStyle),
    borderColor: hex(remote.borderColor),
    backdropMode: pick(remote.backdropMode, SITE_POPUP_BACKDROP_MODES, d.backdropMode),
    backdropBlurAmount: clamp(remote.backdropBlurAmount, SITE_POPUP_LIMITS.blur, d.backdropBlurAmount),
    backdropTintColor: hex(remote.backdropTintColor),
    backdropOpacity: clamp(remote.backdropOpacity, SITE_POPUP_LIMITS.opacity, d.backdropOpacity),
  };
};

// Which layout one announcement gets. Never configured: always the original one. Templates built around a picture
// fall back to the plain notice when the announcement has none
export const popupLayoutOf = (style: SitePopupStyleChoice | undefined, item: { kind: string; hasCover: boolean }): SitePopupLayout => {
  if (!style) return 'classic';
  if (style.variant === 'auto') return item.kind === 'alert' ? 'urgent' : 'classic';
  if ((style.variant === 'flyer' || style.variant === 'split' || style.variant === 'promo') && !item.hasCover) return 'info';
  return style.variant;
};

// Widest the window gets per layout, in px (the split one needs room for both columns)
export const POPUP_MAX_WIDTH: Record<SitePopupLayout, number> = { classic: 768, info: 512, flyer: 576, split: 896, urgent: 544, promo: 672 };

const rgba = (color: string, opacity: number): string => {
  const c = HEX.test(color) ? color : '#000000';
  const n = Number.parseInt(c.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${opacity / 100})`;
};

export interface PopupFrameStyles {
  overlay: CSSProperties;
  panel: CSSProperties;
}

// Inline styles of the page veil and the window; undefined keeps the Dialog's own classes (original look). Inline
// values win over those classes, so the same Dialog serves both
export const popupFrameStyles = (style: SitePopupStyleChoice | undefined): PopupFrameStyles | undefined => {
  if (!style) return undefined;
  const dims = style.backdropMode === 'dim' || style.backdropMode === 'blur_dim';
  const blurs = style.backdropMode === 'blur' || style.backdropMode === 'blur_dim';
  const filter = blurs && style.backdropBlurAmount > 0 ? `blur(${style.backdropBlurAmount}px)` : 'none';
  const widthPx = SITE_POPUP_BORDER_WIDTHS.find(({ key }) => key === style.borderWidth)?.px ?? 1;
  // A double line needs at least 3 px to show as two
  const borderPx = style.borderStyle === 'double' && widthPx > 0 ? Math.max(3, widthPx) : widthPx;
  const borderColor = style.borderColor || 'color-mix(in oklab, var(--foreground) 12%, transparent)';
  return {
    overlay: { background: dims ? rgba(style.backdropTintColor, style.backdropOpacity) : 'transparent', backdropFilter: filter, WebkitBackdropFilter: filter },
    panel: {
      borderRadius: `${style.borderRadius}px`,
      border: borderPx > 0 ? `${borderPx}px ${style.borderStyle} ${borderColor}` : 'none',
      // Replaces the Dialog's 1 px ring, which the border now draws
      boxShadow: '0 24px 48px -12px rgb(0 0 0 / 0.28)',
    },
  };
};

// Summary for the collapsed tag: "Imagen + texto · 16 px · Desenfoque"
export const popupStyleSummary = (style: SitePopupStyleChoice | undefined): string => {
  if (!style) return 'Diseño original';
  const variant = SITE_POPUP_VARIANTS.find(({ key }) => key === style.variant)?.label ?? '';
  const backdrop = SITE_POPUP_BACKDROP_MODES.find(({ key }) => key === style.backdropMode)?.label ?? '';
  return `${variant} · ${style.borderRadius} px · ${backdrop}`;
};

// Client check before saving (the API checks the same)
export const sitePopupStyleError = (style: SitePopupStyleChoice | undefined): string | undefined => {
  if (!style) return undefined;
  if ((style.borderColor && !HEX.test(style.borderColor)) || (style.backdropTintColor && !HEX.test(style.backdropTintColor))) return 'Los colores del pop-up deben usar el formato #rrggbb.';
  return undefined;
};
