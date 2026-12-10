'use client';

import Image from 'next/image';
import { useId, type JSX } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Award,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  ChevronDown,
  Clock,
  Flame,
  Globe,
  GraduationCap,
  Heart,
  Landmark,
  Laptop,
  LogIn,
  MapPin,
  MessageCircle,
  PenLine,
  Percent,
  Phone,
  RotateCcw,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Tag,
  Users,
  Video,
  X,
} from 'lucide';
import type { IconInput } from 'morphicons/react';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { MorphIcon } from '@/components/ui/morph-icon';
import { Switch } from '@/components/ui/switch';
import { controlClassName } from '@/features/protected/academic/components/academic-ui';
import type { InstitutionType } from '@/features/protected/dashboard/types';
import {
  BENEFIT_ICONS,
  DEFAULT_HERO_CONTENT_ORDER,
  HERO_ALIGNMENTS,
  HERO_BLOCK_SIZES,
  HERO_CONTENT_BLOCKS,
  HERO_CTA_ICONS,
  HERO_CTA_SIZES,
  HERO_FONT_STYLES,
  HERO_FRAME_STYLES,
  HERO_HIGHLIGHT_STYLES,
  HERO_MEDIA_ALIGNS,
  HERO_MEDIA_POSITIONS,
  HERO_PROMO_ICONS,
  HERO_PROMO_NOTE_STYLES,
  HERO_PROMO_TONES,
  HERO_SECONDARY_KINDS,
  HERO_SECONDARY_STYLES,
  HERO_SUBTITLE_SIZES,
  HERO_TITLE_GRADIENTS,
  HERO_TITLE_SIZES,
  heroCtaLabel,
  parseHeroMediaOffsetPx,
  SITE_HERO_LIMITS,
} from '@/lib/site-sections';
import type { SiteBackgroundStyle, SiteHeroContent, SiteHeroContentBlockKey, SiteHeroPromoIcon, SiteHighlight } from '@/lib/types';
import { cn } from '@/lib/utils';
import { GradientMarksHint } from './site-gradient-mark-helper';
import { SiteHeroLivePreview } from './site-hero-live-preview';
import { SiteHeroSlidesEditor } from './site-hero-slides-editor';

const benefitIconMap: Record<string, IconInput> = {
  award: Award,
  graduation: GraduationCap,
  clock: Clock,
  calendar: CalendarDays,
  smartphone: Smartphone,
  laptop: Laptop,
  video: Video,
  globe: Globe,
  landmark: Landmark,
  users: Users,
  book: BookOpen,
  shield: ShieldCheck,
  'badge-check': BadgeCheck,
  sparkles: Sparkles,
  map: MapPin,
  heart: Heart,
  star: Star,
};

const ctaIconMap: Record<string, IconInput> = {
  graduation: GraduationCap,
  pen: PenLine,
  send: Send,
  'arrow-right': ArrowRight,
  sparkles: Sparkles,
  message: MessageCircle,
  'log-in': LogIn,
  calendar: CalendarDays,
  phone: Phone,
};

const promoIconMap: Record<SiteHeroPromoIcon, IconInput> = {
  tag: Tag,
  flame: Flame,
  sparkles: Sparkles,
  award: Award,
  percent: Percent,
  clock: Clock,
};

const SHOWCASE_DEFAULT_HIGHLIGHT_ICONS = ['laptop', 'shield', 'landmark', 'globe'] as const;
const PRIMARY_LABEL_PRESETS = ['Matricúlate hoy', 'Inscríbete hoy', 'Postula hoy', 'Solicitar información'] as const;
const SECONDARY_WHATSAPP_PRESETS = ['WhatsApp', 'Escríbenos por WhatsApp', 'Hablar con admisión'] as const;
const SECONDARY_CUSTOM_PRESETS = ['Ver modalidades', 'Contacto', 'Conocer planes'] as const;

export interface SiteHeroCoverTexts {
  badge: string;
  title: string;
  subtitle: string;
}

interface SiteHeroShowcaseEditorProps {
  hero: SiteHeroContent;
  coverText: SiteHeroCoverTexts;
  highlights: SiteHighlight[];
  whatsappNumber: string;
  displayName?: string;
  tagline?: string;
  logoUrl?: string;
  primaryColor?: string;
  accentColor?: string;
  backgroundVariant?: SiteBackgroundStyle;
  type: InstitutionType;
  canEdit: boolean;
  inUse: boolean;
  defaultOpen?: boolean;
  collapsible?: boolean;
  errors: Record<string, string | undefined>;
  onChange: (next: SiteHeroContent) => void;
  onCoverTextChange: (patch: Partial<SiteHeroCoverTexts>) => void;
  onHighlightsChange: (next: SiteHighlight[]) => void;
  onWhatsappNumberChange?: (next: string) => void;
}

// Visual strip of clickable icons for structured lines, promos, or buttons
const IconPickerStrip = ({
  label,
  value,
  options,
  iconMap,
  disabled,
  allowEmpty = false,
  onSelect,
}: {
  label: string;
  value: string;
  options: ReadonlyArray<{ key: string; label: string }>;
  iconMap: Record<string, IconInput>;
  disabled: boolean;
  allowEmpty?: boolean;
  onSelect: (key: string) => void;
}): JSX.Element => (
  <div className="space-y-1.5">
    <span className="block text-xs font-medium text-muted-foreground">{label}</span>
    <div className="flex flex-wrap gap-1.5">
      {allowEmpty && (
        <button
          type="button"
          disabled={disabled}
          onClick={(): void => onSelect('')}
          className={cn('rounded-lg border px-2.5 py-1.5 text-xs transition-colors', value === '' ? 'border-brand bg-brand-soft font-semibold text-foreground' : 'border-border text-muted-foreground hover:bg-secondary')}
        >
          Auto
        </button>
      )}
      {options.map(({ key, label: itemLabel }) => {
        const Icon = iconMap[key] ?? Star;
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            disabled={disabled}
            title={itemLabel}
            aria-label={itemLabel}
            aria-pressed={active}
            onClick={(): void => onSelect(key)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs transition-colors',
              active ? 'border-brand bg-brand-soft font-semibold text-brand' : 'border-border text-muted-foreground hover:bg-secondary hover:text-foreground',
            )}
          >
            <MorphIcon icon={Icon} size={14} />
            <span className="hidden sm:inline">{itemLabel}</span>
          </button>
        );
      })}
    </div>
  </div>
);

// Configuración › Sitio web › Portada dividida (`split_showcase` only): live preview, layout & typography sizing,
// structured lines, promo capsule, 4 small highlight cards with visual icon pickers, pill buttons, and YouTube/MP4 media.
export const SiteHeroShowcaseEditor = ({
  hero,
  coverText,
  highlights,
  whatsappNumber,
  displayName = '',
  tagline = '',
  logoUrl = '',
  primaryColor = '',
  accentColor = '',
  backgroundVariant = 'grid',
  type,
  canEdit,
  inUse,
  defaultOpen = false,
  collapsible = true,
  errors,
  onChange,
  onCoverTextChange,
  onHighlightsChange,
  onWhatsappNumberChange,
}: SiteHeroShowcaseEditorProps): JSX.Element => {
  const uid = useId();
  const { promo, primaryCta, slides, layout, featureLine, trustLine, secondaryCta, media } = hero;
  const hasErrors = Boolean(
    errors['hero.promo'] ||
      errors['hero.primaryCta'] ||
      errors['hero.secondaryCta'] ||
      errors['hero.lines'] ||
      errors['hero.layout'] ||
      errors['hero.media'] ||
      errors['hero.slides'] ||
      errors.highlights,
  );

  const applyShowcasePreset = (): void => {
    onChange({
      ...hero,
      layout: {
        ...layout,
        align: 'center',
        titleGradient: 'full',
        highlightStyle: 'solid',
        ctaSize: 'lg',
        frameStyle: 'subtle',
      },
      promo: { ...promo, tone: 'warm', noteStyle: 'text' },
      secondaryCta: { ...secondaryCta, style: 'whatsapp' },
      media: { ...media, controlsMode: 'dock', logoPosition: 'top_right' },
    });
    // Fill missing highlight icons safely without touching existing text or user-chosen icons
    if (highlights.some((h) => !h.icon)) {
      onHighlightsChange(highlights.map((h, i) => ({ ...h, icon: h.icon || SHOWCASE_DEFAULT_HIGHLIGHT_ICONS[i % SHOWCASE_DEFAULT_HIGHLIGHT_ICONS.length] })));
    }
  };

  const contentOrder = layout.contentOrder ?? DEFAULT_HERO_CONTENT_ORDER;
  const moveContentBlock = (from: number, to: number): void => {
    if (to < 0 || to >= contentOrder.length) return;
    const next = [...contentOrder];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange({ ...hero, layout: { ...layout, contentOrder: next } });
  };

  const blockToggleMap: Partial<Record<SiteHeroContentBlockKey, { checked: boolean; onToggle: (next: boolean) => void }>> = {
    badge: { checked: !layout.hideBadge, onToggle: (v): void => onChange({ ...hero, layout: { ...layout, hideBadge: !v } }) },
    subtitle: { checked: !layout.hideSubtitle, onToggle: (v): void => onChange({ ...hero, layout: { ...layout, hideSubtitle: !v } }) },
    lines: {
      checked: featureLine.enabled || trustLine.enabled,
      onToggle: (v): void => onChange({ ...hero, featureLine: { ...featureLine, enabled: v }, trustLine: { ...trustLine, enabled: v } }),
    },
    promo: { checked: promo.enabled, onToggle: (v): void => onChange({ ...hero, promo: { ...promo, enabled: v } }) },
    highlights: { checked: !layout.hideHighlights, onToggle: (v): void => onChange({ ...hero, layout: { ...layout, hideHighlights: !v } }) },
    ctas: {
      checked: !layout.hidePrimaryCta || !secondaryCta.hide,
      onToggle: (v): void => onChange({ ...hero, layout: { ...layout, hidePrimaryCta: !v }, secondaryCta: { ...secondaryCta, hide: !v } }),
    },
  };

  const primaryPreviewIcon = ctaIconMap[primaryCta.icon] ?? GraduationCap;
  const secondaryPreviewIcon = secondaryCta.icon ? (ctaIconMap[secondaryCta.icon] ?? ArrowRight) : null;

  const editorBody: JSX.Element = (
    <div className={cn('space-y-6', collapsible ? 'border-t border-dashed border-border p-4 md:p-5' : 'mt-5 border-t border-border pt-5')}>
      <SiteHeroLivePreview
        hero={hero}
        coverText={coverText}
        highlights={highlights}
        displayName={displayName}
        tagline={tagline}
        logoUrl={logoUrl}
        primaryColor={primaryColor}
        accentColor={accentColor}
        whatsappNumber={whatsappNumber}
        backgroundVariant={backgroundVariant}
        type={type}
        canEdit={canEdit}
        onApplyShowcasePreset={applyShowcasePreset}
      />

        {/* Master Component Visibility, Position, Order, Frame, Sizes & Typography */}
        <fieldset disabled={!canEdit} className="space-y-5 rounded-xl border border-border bg-background p-4">
          <legend className="px-1 text-sm font-semibold text-foreground">Posición, orden, tamaños, marco adaptable y tipografía</legend>

          {/* Split Position & Theme-Adaptive Frame */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-muted-foreground">Posición en modo dividido</span>
              <div role="radiogroup" aria-label="Posición en modo dividido" className="grid grid-cols-2 gap-1.5 rounded-lg bg-secondary p-1">
                {HERO_MEDIA_POSITIONS.map(({ key, label }) => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={layout.mediaPosition === key}
                    onClick={(): void => onChange({ ...hero, layout: { ...layout, mediaPosition: key } })}
                    className={cn('rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors', layout.mediaPosition === key ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground')}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-muted-foreground">Marco para distinguir la portada (claro y oscuro)</span>
              <div role="radiogroup" aria-label="Marco adaptable de portada" className="grid grid-cols-2 gap-1.5">
                {HERO_FRAME_STYLES.map(({ key, label, hint }) => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={layout.frameStyle === key}
                    title={hint}
                    onClick={(): void => onChange({ ...hero, layout: { ...layout, frameStyle: key } })}
                    className={cn(
                      'rounded-lg border px-2.5 py-2 text-left text-xs transition-colors',
                      layout.frameStyle === key ? 'border-brand bg-brand-soft font-semibold text-foreground' : 'border-border text-muted-foreground hover:bg-secondary hover:text-foreground',
                    )}
                  >
                    <span className="block font-semibold text-foreground">{label}</span>
                    <span className="line-clamp-1 text-[10px] opacity-80">{hint}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-3 border-t border-border pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="block text-xs font-medium text-muted-foreground">Posición vertical del multimedia (arriba ↔ abajo)</span>
                <p className="text-[11px] text-muted-foreground">Sube o baja el video/imagen respecto al texto cuando está a la derecha o izquierda.</p>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={0}
                  max={160}
                  step={4}
                  disabled={!canEdit || layout.mediaPosition === 'top' || layout.mediaPosition === 'bottom'}
                  aria-label="Desplazamiento vertical del multimedia en píxeles"
                  value={parseHeroMediaOffsetPx(layout.mediaAlign) ?? 0}
                  onChange={(e): void => {
                    const px = Math.min(160, Math.max(0, Number.parseInt(e.target.value, 10) || 0));
                    onChange({ ...hero, layout: { ...layout, mediaAlign: px === 0 ? 'start' : `offset:${px}px` } });
                  }}
                  className="h-8 w-16 rounded-md border border-input bg-background px-2 text-center text-xs font-semibold text-foreground tabular-nums disabled:opacity-50"
                />
                <span className="text-xs text-muted-foreground">px</span>
              </div>
            </div>
            <div role="radiogroup" aria-label="Alineación vertical del multimedia" className="grid grid-cols-2 gap-1 rounded-lg bg-secondary p-1 sm:grid-cols-4">
              {HERO_MEDIA_ALIGNS.map(({ key, label, hint }) => (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  title={hint}
                  aria-checked={layout.mediaAlign === key}
                  disabled={!canEdit || layout.mediaPosition === 'top' || layout.mediaPosition === 'bottom'}
                  onClick={(): void => onChange({ ...hero, layout: { ...layout, mediaAlign: key } })}
                  className={cn(
                    'rounded-md px-2 py-1.5 text-xs font-medium transition-colors disabled:opacity-50',
                    layout.mediaAlign === key ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <input
              type="range"
              min={0}
              max={160}
              step={4}
              disabled={!canEdit || layout.mediaPosition === 'top' || layout.mediaPosition === 'bottom'}
              aria-label="Deslizador de posición vertical del multimedia"
              value={parseHeroMediaOffsetPx(layout.mediaAlign) ?? 0}
              onChange={(e): void => {
                const px = Math.min(160, Math.max(0, Number.parseInt(e.target.value, 10) || 0));
                onChange({ ...hero, layout: { ...layout, mediaAlign: px === 0 ? 'start' : `offset:${px}px` } });
              }}
              className="h-2 w-full cursor-pointer accent-(--brand) disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          <div className="grid gap-4 border-t border-border pt-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-muted-foreground">Tamaño general de la portada</span>
              <div role="radiogroup" aria-label="Tamaño general de la portada" className="grid grid-cols-3 gap-1 rounded-lg bg-secondary p-1">
                {HERO_BLOCK_SIZES.map(({ key, label }) => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={layout.sectionSize === key}
                    onClick={(): void => onChange({ ...hero, layout: { ...layout, sectionSize: key } })}
                    className={cn('rounded-md px-2 py-1.5 text-xs font-medium transition-colors', layout.sectionSize === key ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground')}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-muted-foreground">Tamaño del panel multimedia</span>
              <div role="radiogroup" aria-label="Tamaño del panel multimedia" className="grid grid-cols-3 gap-1 rounded-lg bg-secondary p-1">
                {HERO_BLOCK_SIZES.map(({ key, label }) => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={layout.mediaSize === key}
                    onClick={(): void => onChange({ ...hero, layout: { ...layout, mediaSize: key } })}
                    className={cn('rounded-md px-2 py-1.5 text-xs font-medium transition-colors', layout.mediaSize === key ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground')}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-muted-foreground">Alineación de la columna izquierda</span>
              <div role="radiogroup" aria-label="Alineación de la columna izquierda" className="grid grid-cols-2 gap-1 rounded-lg bg-secondary p-1">
                {HERO_ALIGNMENTS.map(({ key, label }) => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={layout.align === key}
                    onClick={(): void => onChange({ ...hero, layout: { ...layout, align: key } })}
                    className={cn('rounded-md px-3 py-1.5 text-xs font-medium transition-colors', layout.align === key ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground')}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-muted-foreground">Degradado del título principal</span>
              <div role="radiogroup" aria-label="Degradado del título principal" className="grid grid-cols-2 gap-1 rounded-lg bg-secondary p-1">
                {HERO_TITLE_GRADIENTS.map(({ key, label }) => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={layout.titleGradient === key}
                    onClick={(): void => onChange({ ...hero, layout: { ...layout, titleGradient: key } })}
                    className={cn('rounded-md px-3 py-1.5 text-xs font-medium transition-colors', layout.titleGradient === key ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground')}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-muted-foreground">Tamaño del título principal (H1)</span>
              <div role="radiogroup" aria-label="Tamaño del título principal" className="grid grid-cols-4 gap-1 rounded-lg bg-secondary p-1">
                {HERO_TITLE_SIZES.map(({ key, label, sample }) => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={layout.titleSize === key}
                    title={sample}
                    onClick={(): void => onChange({ ...hero, layout: { ...layout, titleSize: key } })}
                    className={cn('rounded-md px-2 py-1.5 text-xs font-medium transition-colors', layout.titleSize === key ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground')}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-muted-foreground">Tamaño de textos informativos (subtítulo y líneas)</span>
              <div role="radiogroup" aria-label="Tamaño de textos informativos" className="grid grid-cols-3 gap-1 rounded-lg bg-secondary p-1">
                {HERO_SUBTITLE_SIZES.map(({ key, label }) => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={layout.subtitleSize === key}
                    onClick={(): void => onChange({ ...hero, layout: { ...layout, subtitleSize: key } })}
                    className={cn('rounded-md px-2 py-1.5 text-xs font-medium transition-colors', layout.subtitleSize === key ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground')}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Font / Typography Style Picker */}
          <div className="space-y-2 border-t border-border pt-3">
            <span className="block text-xs font-medium text-muted-foreground">Estilo tipográfico de la portada dividida</span>
            <div role="radiogroup" aria-label="Estilo tipográfico de la portada dividida" className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {HERO_FONT_STYLES.map(({ key, label, hint, fontFamily }) => (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={layout.fontStyle === key}
                  title={hint}
                  onClick={(): void => onChange({ ...hero, layout: { ...layout, fontStyle: key } })}
                  className={cn(
                    'flex flex-col items-start gap-0.5 rounded-lg border px-3 py-2 text-left transition-colors',
                    layout.fontStyle === key ? 'border-brand bg-brand-soft text-foreground' : 'border-border text-muted-foreground hover:bg-secondary hover:text-foreground',
                  )}
                >
                  <span style={{ fontFamily }} className="text-sm font-bold text-foreground">
                    Aa Bb
                  </span>
                  <span className="text-xs font-semibold">{label}</span>
                  <span className="line-clamp-1 text-[10px] opacity-80">{hint}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Component Order & Visibility */}
          <div className="space-y-2 border-t border-border pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">Orden y visibilidad de elementos de la portada</span>
              <button
                type="button"
                disabled={!canEdit}
                onClick={(): void => onChange({ ...hero, layout: { ...layout, contentOrder: [...DEFAULT_HERO_CONTENT_ORDER] } })}
                className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <MorphIcon icon={RotateCcw} size={11} />
                Restablecer orden
              </button>
            </div>
            <ol className="divide-y divide-border rounded-xl border border-border bg-surface/40">
              {contentOrder.map((blockKey, i) => {
                const label = HERO_CONTENT_BLOCKS.find((b) => b.key === blockKey)?.label ?? blockKey;
                const toggle = blockToggleMap[blockKey];
                return (
                  <li key={blockKey} className="flex items-center gap-2 px-3 py-2 text-xs">
                    <span className="w-4 font-semibold text-muted-foreground tabular-nums">{i + 1}.</span>
                    <span className="flex-1 font-medium text-foreground">{label}</span>
                    {toggle ? (
                      <Switch checked={toggle.checked} disabled={!canEdit} onCheckedChange={toggle.onToggle} aria-label={`Mostrar ${label}`} />
                    ) : (
                      <span className="pill bg-secondary text-[10px] text-muted-foreground">Principal</span>
                    )}
                    <button
                      type="button"
                      aria-label={`Subir ${label}`}
                      disabled={!canEdit || i === 0}
                      onClick={(): void => moveContentBlock(i, i - 1)}
                      className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-30"
                    >
                      <MorphIcon icon={ArrowUp} size={13} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Bajar ${label}`}
                      disabled={!canEdit || i === contentOrder.length - 1}
                      onClick={(): void => moveContentBlock(i, i + 1)}
                      className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-30"
                    >
                      <MorphIcon icon={ArrowDown} size={13} />
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
          {errors['hero.layout'] && <p className="text-sm text-destructive">{errors['hero.layout']}</p>}
        </fieldset>

        {/* Block 1: Hierarchical Texts & Structured Value Lines */}
        <fieldset disabled={!canEdit} className="space-y-4 border-t border-border pt-6">
          <legend className="text-sm font-semibold text-foreground">Textos jerárquicos y líneas de respaldo</legend>
          <p className="-mt-2 text-xs text-muted-foreground">Usa *asteriscos* alrededor de las palabras que quieras resaltar con el color de marca (ej.: *2 grados en 1 año*), o $$dólares$$ para el dorado y otros degradados.</p>
          <GradientMarksHint />

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id={`${uid}-cover-badge`} label="Etiqueta superior (kicker)" error={errors.heroBadge}>
              <Input id={`${uid}-cover-badge`} value={coverText.badge} maxLength={80} placeholder="N.° 1 EN EDUCACIÓN VIRTUAL · ATENCIÓN INTERNACIONAL" aria-invalid={Boolean(errors.heroBadge)} onChange={(e): void => onCoverTextChange({ badge: e.target.value })} className={controlClassName} />
            </FormField>
            <FormField id={`${uid}-cover-title`} label="Título principal (H1)" hint="Palabras reales separadas por espacios (sin repetir letras seguidas)." error={errors.heroTitle}>
              <Input id={`${uid}-cover-title`} value={coverText.title} maxLength={120} placeholder="CEBA INTERNACIONAL MI PERÚ" aria-invalid={Boolean(errors.heroTitle)} onChange={(e): void => onCoverTextChange({ title: e.target.value })} className={controlClassName} />
            </FormField>
            <div className="sm:col-span-2">
              <FormField id={`${uid}-cover-subtitle`} label="Subtítulo principal" hint="Admite *resaltados* en azul de marca y saltos de línea" error={errors.heroSubtitle}>
                <Input id={`${uid}-cover-subtitle`} value={coverText.subtitle} maxLength={300} placeholder="Termina tu primaria o secundaria · *2 grados en 1 año*" aria-invalid={Boolean(errors.heroSubtitle)} onChange={(e): void => onCoverTextChange({ subtitle: e.target.value })} className={controlClassName} />
              </FormField>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {/* Feature Line */}
            <div className="space-y-3 rounded-xl border border-border bg-background p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-foreground">Frase destacada con ícono</span>
                <Switch checked={featureLine.enabled} disabled={!canEdit} onCheckedChange={(next): void => onChange({ ...hero, featureLine: { ...featureLine, enabled: next } })} />
              </div>
              {featureLine.enabled && (
                <>
                  <FormField id={`${uid}-feature-text`} label="Texto" hint="Ej.: Estudia *100% virtual* desde cualquier país">
                    <Input id={`${uid}-feature-text`} value={featureLine.text} maxLength={SITE_HERO_LIMITS.lineText} placeholder="Estudia *100% virtual* desde cualquier país" onChange={(e): void => onChange({ ...hero, featureLine: { ...featureLine, text: e.target.value } })} className={controlClassName} />
                  </FormField>
                  <IconPickerStrip
                    label="Ícono de la frase"
                    value={featureLine.icon}
                    options={BENEFIT_ICONS}
                    iconMap={benefitIconMap}
                    disabled={!canEdit}
                    allowEmpty
                    onSelect={(icon): void => onChange({ ...hero, featureLine: { ...featureLine, icon } })}
                  />
                </>
              )}
            </div>

            {/* Trust / Authorization Line */}
            <div className="space-y-3 rounded-xl border border-border bg-background p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-foreground">Línea de respaldo / autorización</span>
                <Switch checked={trustLine.enabled} disabled={!canEdit} onCheckedChange={(next): void => onChange({ ...hero, trustLine: { ...trustLine, enabled: next } })} />
              </div>
              {trustLine.enabled && (
                <>
                  <FormField id={`${uid}-trust-text`} label="Texto" hint="Ej.: Autorizado por el *Ministerio de Educación*.">
                    <Input id={`${uid}-trust-text`} value={trustLine.text} maxLength={SITE_HERO_LIMITS.lineText} placeholder="Autorizado por el *Ministerio de Educación*." onChange={(e): void => onChange({ ...hero, trustLine: { ...trustLine, text: e.target.value } })} className={controlClassName} />
                  </FormField>
                  <IconPickerStrip
                    label="Ícono opcional"
                    value={trustLine.icon}
                    options={BENEFIT_ICONS.filter(({ key }) => ['landmark', 'shield', 'badge-check', 'award', 'globe', 'graduation', 'sparkles'].includes(key))}
                    iconMap={benefitIconMap}
                    disabled={!canEdit}
                    allowEmpty
                    onSelect={(icon): void => onChange({ ...hero, trustLine: { ...trustLine, icon } })}
                  />
                </>
              )}
            </div>
          </div>
          {errors['hero.lines'] && <p className="text-sm text-destructive">{errors['hero.lines']}</p>}
        </fieldset>

        {/* Block 2: Promo Capsule */}
        <fieldset disabled={!canEdit} className="space-y-4 border-t border-border pt-6">
          <legend className="text-sm font-semibold text-foreground">Banda de promoción</legend>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <Switch checked={promo.enabled} disabled={!canEdit} onCheckedChange={(next): void => onChange({ ...hero, promo: { ...promo, enabled: next } })} />
            Mostrar cápsula de promoción
          </label>
          {promo.enabled && (
            <div className="space-y-4 rounded-xl border border-border bg-background p-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField id={`${uid}-promo-label`} label="Etiqueta" hint="Ej.: PROMOCIÓN MATRÍCULA">
                  <Input id={`${uid}-promo-label`} value={promo.label} maxLength={SITE_HERO_LIMITS.promoLabel} placeholder="PROMOCIÓN MATRÍCULA" onChange={(e): void => onChange({ ...hero, promo: { ...promo, label: e.target.value } })} className={controlClassName} />
                </FormField>
                <FormField id={`${uid}-promo-note`} label="Nota de urgencia" hint="Opcional. Ej.: Reserva hoy">
                  <Input id={`${uid}-promo-note`} value={promo.note} maxLength={SITE_HERO_LIMITS.promoNote} placeholder="Reserva hoy" onChange={(e): void => onChange({ ...hero, promo: { ...promo, note: e.target.value } })} className={controlClassName} />
                </FormField>
                <FormField id={`${uid}-promo-old`} label="Precio o texto anterior" hint="Opcional; se muestra tachado.">
                  <Input id={`${uid}-promo-old`} value={promo.oldValue} maxLength={SITE_HERO_LIMITS.promoValue} placeholder="S/ 40.00" onChange={(e): void => onChange({ ...hero, promo: { ...promo, oldValue: e.target.value } })} className={controlClassName} />
                </FormField>
                <FormField id={`${uid}-promo-value`} label="Valor destacado" error={errors['hero.promo']}>
                  <Input id={`${uid}-promo-value`} value={promo.value} maxLength={SITE_HERO_LIMITS.promoValue} placeholder="S/ 29.90" aria-invalid={Boolean(errors['hero.promo'])} onChange={(e): void => onChange({ ...hero, promo: { ...promo, value: e.target.value } })} className={controlClassName} />
                </FormField>
              </div>

              <div className="grid gap-4 border-t border-border pt-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-muted-foreground">Tono de la cápsula</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {HERO_PROMO_TONES.map(({ key, label, hint }) => (
                      <button
                        key={key}
                        type="button"
                        title={hint}
                        onClick={(): void => onChange({ ...hero, promo: { ...promo, tone: key } })}
                        className={cn('rounded-lg border px-2.5 py-1.5 text-xs transition-colors', promo.tone === key ? 'border-brand bg-brand-soft font-semibold text-foreground' : 'border-border text-muted-foreground hover:bg-secondary')}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-muted-foreground">Estilo de nota de urgencia</span>
                  <div className="grid grid-cols-2 gap-1 rounded-lg bg-secondary p-1">
                    {HERO_PROMO_NOTE_STYLES.map(({ key, label }) => (
                      <button
                        key={key}
                        type="button"
                        onClick={(): void => onChange({ ...hero, promo: { ...promo, noteStyle: key } })}
                        className={cn('rounded-md px-2.5 py-1 text-xs font-medium transition-colors', promo.noteStyle === key ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground')}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <IconPickerStrip
                label="Ícono inicial"
                value={promo.icon}
                options={HERO_PROMO_ICONS}
                iconMap={promoIconMap}
                disabled={!canEdit}
                allowEmpty
                onSelect={(icon): void => onChange({ ...hero, promo: { ...promo, icon: icon as SiteHeroPromoIcon | '' } })}
              />
            </div>
          )}
          {!promo.enabled && errors['hero.promo'] && <p className="text-sm text-destructive">{errors['hero.promo']}</p>}
        </fieldset>

        {/* Block 3: 4 Small Highlight Cards with Visual Icon Pickers */}
        <fieldset disabled={!canEdit} className="space-y-4 border-t border-border pt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <legend className="text-sm font-semibold text-foreground">Tarjetas chiquitas con ícono (hasta {SITE_HERO_LIMITS.highlights})</legend>
              <p className="mt-0.5 text-xs text-muted-foreground">Haz clic en un ícono en cada tarjeta para mostrarlo como en la referencia (ej.: 100% virtual, Legal y oficial, MINEDU, Todo el mundo).</p>
            </div>
            <div role="radiogroup" aria-label="Estilo de ícono de tarjetas" className="flex gap-1 rounded-lg bg-secondary p-1">
              {HERO_HIGHLIGHT_STYLES.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={layout.highlightStyle === key}
                  onClick={(): void => onChange({ ...hero, layout: { ...layout, highlightStyle: key } })}
                  className={cn('rounded-md px-2.5 py-1 text-xs font-medium transition-colors', layout.highlightStyle === key ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground')}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {highlights.map((h, i): JSX.Element => {
              const CardIcon = h.icon ? (benefitIconMap[h.icon] ?? Star) : null;
              return (
                <div key={i} className="space-y-2.5 rounded-xl border border-border bg-background p-3.5">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        'flex size-8 shrink-0 items-center justify-center rounded-lg border',
                        h.icon
                          ? layout.highlightStyle === 'solid'
                            ? 'border-brand bg-brand-solid text-white'
                            : 'border-brand/25 bg-brand-soft text-brand'
                          : 'border-dashed border-border text-muted-foreground',
                      )}
                    >
                      {CardIcon ? <MorphIcon icon={CardIcon} size={15} /> : <span className="text-[10px]">—</span>}
                    </span>
                    <span className="text-xs font-semibold text-foreground">Tarjeta {i + 1}</span>
                    <span className="ml-auto text-[11px] text-muted-foreground">{BENEFIT_ICONS.find((b) => b.key === h.icon)?.label ?? 'Sin ícono'}</span>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    <Input aria-label={`Tarjeta ${i + 1}: título`} value={h.title} placeholder="Ej.: 100% virtual" maxLength={40} onChange={(e): void => onHighlightsChange(highlights.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} className={controlClassName} />
                    <Input aria-label={`Tarjeta ${i + 1}: texto`} value={h.text} placeholder="Ej.: Clases en línea" maxLength={120} onChange={(e): void => onHighlightsChange(highlights.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} className={controlClassName} />
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[11px] font-medium text-muted-foreground">Ícono visual</span>
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        title="Sin ícono"
                        aria-label={`Tarjeta ${i + 1}: sin ícono`}
                        aria-pressed={h.icon === ''}
                        onClick={(): void => onHighlightsChange(highlights.map((x, j) => (j === i ? { ...x, icon: '' } : x)))}
                        className={cn('flex size-7 items-center justify-center rounded-md border text-[11px] transition-colors', h.icon === '' ? 'border-brand bg-brand-soft font-semibold text-brand' : 'border-border text-muted-foreground hover:bg-secondary')}
                      >
                        <MorphIcon icon={X} size={12} />
                      </button>
                      {BENEFIT_ICONS.map(({ key, label }) => {
                        const Icon = benefitIconMap[key] ?? Star;
                        const active = h.icon === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            title={label}
                            aria-label={`Tarjeta ${i + 1}: ${label}`}
                            aria-pressed={active}
                            onClick={(): void => onHighlightsChange(highlights.map((x, j) => (j === i ? { ...x, icon: key } : x)))}
                            className={cn('flex size-7 items-center justify-center rounded-md border transition-colors', active ? 'border-brand bg-brand-soft text-brand shadow-2xs' : 'border-border text-muted-foreground hover:bg-secondary hover:text-foreground')}
                          >
                            <MorphIcon icon={Icon} size={13} />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {errors.highlights && <p className="text-sm text-destructive">{errors.highlights}</p>}
        </fieldset>

        {/* Block 4: Primary & Secondary/WhatsApp Pill Action Buttons */}
        <fieldset disabled={!canEdit} className="space-y-4 border-t border-border pt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <legend className="text-sm font-semibold text-foreground">Botones de acción (píldoras)</legend>
              <p className="mt-0.5 text-xs text-muted-foreground">Configura el texto, destino, ícono, estilo y tamaño de los botones bajo las tarjetas.</p>
            </div>
            <div role="radiogroup" aria-label="Tamaño de botones" className="flex gap-1 rounded-lg bg-secondary p-1">
              {HERO_CTA_SIZES.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={layout.ctaSize === key}
                  onClick={(): void => onChange({ ...hero, layout: { ...layout, ctaSize: key } })}
                  className={cn('rounded-md px-2.5 py-1 text-xs font-medium transition-colors', layout.ctaSize === key ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground')}
                >
                  Botones: {label}
                </button>
              ))}
            </div>
          </div>

          {/* Live dual-button bar preview */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-border bg-background/80 px-4 py-3">
            <span className="text-[11px] font-medium text-muted-foreground">Vista rápida:</span>
            {!layout.hidePrimaryCta && (
              <span className={cn('inline-flex items-center gap-2 rounded-full bg-brand-solid font-semibold text-white shadow-xs', layout.ctaSize === 'lg' ? 'h-10 px-5 text-sm' : 'h-9 px-4 text-xs')}>
                <MorphIcon icon={primaryPreviewIcon} size={15} />
                {primaryCta.label.trim() || heroCtaLabel[type]}
              </span>
            )}
            {!secondaryCta.hide && (
              <span
                className={cn(
                  'inline-flex items-center gap-2 rounded-full font-semibold',
                  layout.ctaSize === 'lg' ? 'h-10 px-5 text-sm' : 'h-9 px-4 text-xs',
                  secondaryCta.style === 'whatsapp' && 'bg-[#25D366] text-white',
                  secondaryCta.style === 'outline' && 'border border-border bg-background text-foreground',
                  secondaryCta.style === 'soft' && 'border border-brand/25 bg-brand-soft text-brand',
                )}
              >
                {secondaryCta.kind === 'custom' ? secondaryPreviewIcon && <MorphIcon icon={secondaryPreviewIcon} size={15} /> : <Image src="/icons/whatsapp-icon.svg" alt="" width={16} height={16} unoptimized className={cn('size-4', secondaryCta.style === 'whatsapp' && 'brightness-0 invert')} />}
                {secondaryCta.label.trim() || (secondaryCta.kind === 'whatsapp' ? 'WhatsApp' : 'Botón secundario')}
              </span>
            )}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {/* Primary CTA */}
            <div className="space-y-3 rounded-xl border border-border bg-background p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-foreground">Botón principal</span>
                <Switch checked={!layout.hidePrimaryCta} disabled={!canEdit} onCheckedChange={(next): void => onChange({ ...hero, layout: { ...layout, hidePrimaryCta: !next } })} />
              </div>
              <FormField id={`${uid}-cta-label`} label="Texto">
                <Input id={`${uid}-cta-label`} value={primaryCta.label} maxLength={SITE_HERO_LIMITS.ctaLabel} placeholder={heroCtaLabel[type]} onChange={(e): void => onChange({ ...hero, primaryCta: { ...primaryCta, label: e.target.value } })} className={controlClassName} />
              </FormField>
              <div className="flex flex-wrap gap-1.5">
                {PRIMARY_LABEL_PRESETS.map((preset) => (
                  <button key={preset} type="button" onClick={(): void => onChange({ ...hero, primaryCta: { ...primaryCta, label: preset } })} className="rounded-md border border-border px-2 py-0.5 text-[11px] text-muted-foreground hover:bg-secondary hover:text-foreground">
                    {preset}
                  </button>
                ))}
              </div>
              <FormField id={`${uid}-cta-href`} label="Destino" hint="https://…, /contact o #matricula" error={errors['hero.primaryCta']}>
                <Input id={`${uid}-cta-href`} value={primaryCta.href} maxLength={SITE_HERO_LIMITS.ctaHref} placeholder="#matricula" inputMode="url" aria-invalid={Boolean(errors['hero.primaryCta'])} onChange={(e): void => onChange({ ...hero, primaryCta: { ...primaryCta, href: e.target.value } })} className={controlClassName} />
              </FormField>
              <div className="flex flex-wrap gap-1.5">
                {['#matricula', '/contact', '/auth/signin'].map((preset) => (
                  <button key={preset} type="button" onClick={(): void => onChange({ ...hero, primaryCta: { ...primaryCta, href: preset } })} className="rounded-md border border-border px-2 py-0.5 text-[11px] text-muted-foreground hover:bg-secondary hover:text-foreground">
                    {preset}
                  </button>
                ))}
              </div>
              <IconPickerStrip
                label="Ícono del botón"
                value={primaryCta.icon}
                options={HERO_CTA_ICONS}
                iconMap={ctaIconMap}
                disabled={!canEdit}
                allowEmpty
                onSelect={(icon): void => onChange({ ...hero, primaryCta: { ...primaryCta, icon } })}
              />
            </div>

            {/* Secondary / WhatsApp CTA */}
            <div className="space-y-3 rounded-xl border border-border bg-background p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-foreground">Botón secundario / WhatsApp</span>
                <Switch checked={!secondaryCta.hide} disabled={!canEdit} onCheckedChange={(next): void => onChange({ ...hero, secondaryCta: { ...secondaryCta, hide: !next } })} />
              </div>

              <div role="radiogroup" aria-label="Tipo de botón secundario" className="grid grid-cols-2 gap-1 rounded-lg bg-secondary p-1">
                {HERO_SECONDARY_KINDS.map(({ key, label }) => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={secondaryCta.kind === key}
                    onClick={(): void => onChange({ ...hero, secondaryCta: { ...secondaryCta, kind: key } })}
                    className={cn('rounded-md px-2.5 py-1 text-xs font-medium transition-colors', secondaryCta.kind === key ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground')}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {secondaryCta.kind === 'whatsapp' && !whatsappNumber.trim() && (
                <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
                  Falta el número de WhatsApp: mientras esté vacío, el botón no se mostrará en la portada pública.
                </p>
              )}

              {secondaryCta.kind === 'whatsapp' && onWhatsappNumberChange && (
                <FormField id={`${uid}-wa-number`} label="Número de WhatsApp (sincronizado con Contacto)" hint="51 y 9 dígitos, ej.: 51987654321" error={errors.whatsappNumber}>
                  <Input id={`${uid}-wa-number`} value={whatsappNumber} maxLength={20} inputMode="numeric" placeholder="51987654321" aria-invalid={Boolean(errors.whatsappNumber)} onChange={(e): void => onWhatsappNumberChange(e.target.value)} className={controlClassName} />
                </FormField>
              )}

              <FormField id={`${uid}-sec-label`} label="Texto del botón">
                <Input id={`${uid}-sec-label`} value={secondaryCta.label} maxLength={SITE_HERO_LIMITS.ctaLabel} placeholder={secondaryCta.kind === 'whatsapp' ? 'WhatsApp' : 'Ver planes'} onChange={(e): void => onChange({ ...hero, secondaryCta: { ...secondaryCta, label: e.target.value } })} className={controlClassName} />
              </FormField>

              <div className="flex flex-wrap gap-1.5">
                {(secondaryCta.kind === 'whatsapp' ? SECONDARY_WHATSAPP_PRESETS : SECONDARY_CUSTOM_PRESETS).map((preset) => (
                  <button key={preset} type="button" onClick={(): void => onChange({ ...hero, secondaryCta: { ...secondaryCta, label: preset } })} className="rounded-md border border-border px-2 py-0.5 text-[11px] text-muted-foreground hover:bg-secondary hover:text-foreground">
                    {preset}
                  </button>
                ))}
              </div>

              {secondaryCta.kind === 'custom' && (
                <>
                  <FormField id={`${uid}-sec-href`} label="Destino" error={errors['hero.secondaryCta']}>
                    <Input id={`${uid}-sec-href`} value={secondaryCta.href} maxLength={SITE_HERO_LIMITS.ctaHref} placeholder="/contact o https://…" inputMode="url" onChange={(e): void => onChange({ ...hero, secondaryCta: { ...secondaryCta, href: e.target.value } })} className={controlClassName} />
                  </FormField>
                  <IconPickerStrip
                    label="Ícono del botón secundario"
                    value={secondaryCta.icon}
                    options={HERO_CTA_ICONS}
                    iconMap={ctaIconMap}
                    disabled={!canEdit}
                    allowEmpty
                    onSelect={(icon): void => onChange({ ...hero, secondaryCta: { ...secondaryCta, icon } })}
                  />
                </>
              )}

              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-muted-foreground">Estilo visual</span>
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-secondary p-1">
                  {HERO_SECONDARY_STYLES.map(({ key, label }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={(): void => onChange({ ...hero, secondaryCta: { ...secondaryCta, style: key } })}
                      className={cn('rounded-md px-2 py-1 text-xs font-medium transition-colors', secondaryCta.style === key ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground')}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              {secondaryCta.kind !== 'custom' && errors['hero.secondaryCta'] && <p className="text-sm text-destructive">{errors['hero.secondaryCta']}</p>}
            </div>
          </div>
        </fieldset>

        {/* Block 5: Multimedia Player & Slides */}
        <SiteHeroSlidesEditor
          slides={slides}
          media={media}
          canEdit={canEdit}
          slidesError={errors['hero.slides']}
          mediaError={errors['hero.media']}
          onSlidesChange={(next): void => onChange({ ...hero, slides: next })}
          onMediaChange={(next): void => onChange({ ...hero, media: next })}
        />
      </div>
  );

  if (!collapsible) return editorBody;

  return (
    <details open={defaultOpen || hasErrors || undefined} className="group mt-6 rounded-xl border border-dashed border-border bg-surface/40">
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
            Componentes de «Dividido con multimedia»: textos, tipografía, íconos, botones y videos
            <span className="pill bg-secondary text-muted-foreground">Solo portada dividida</span>
            {inUse && <span className="pill bg-brand-soft text-brand">En uso</span>}
            {hasErrors && <span className="size-1.5 rounded-full bg-destructive" aria-label="con errores" />}
          </span>
          <span className="mt-0.5 block max-w-2xl text-xs leading-5 text-muted-foreground">
            Personaliza exclusivamente la portada dividida: tamaño de títulos, estilos de letra, íconos visuales, tarjetas pequeñas, botones píldora, promoción y videos YouTube/MP4 con vista previa en vivo.
          </span>
        </span>
        <MorphIcon icon={ChevronDown} size={16} className="shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      {editorBody}
    </details>
  );
};
