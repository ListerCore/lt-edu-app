'use client';

import Image from 'next/image';
import { useState, type CSSProperties, type JSX } from 'react';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Film,
  Flame,
  Globe,
  GraduationCap,
  Heart,
  Landmark,
  Laptop,
  LogIn,
  MapPin,
  Maximize,
  MessageCircle,
  Pause,
  PenLine,
  Percent,
  Phone,
  Play,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Tag,
  Users,
  Video,
  Volume2,
  WandSparkles,
} from 'lucide';
import type { IconInput } from 'morphicons/react';
import { SiteBackdropVisual } from '@/components/layout/site-background';
import { MorphIcon } from '@/components/ui/morph-icon';
import type { InstitutionType } from '@/features/protected/dashboard/types';
import { Highlighted } from '@/features/public/landing/components/highlighted';
import { cloudinarySized, isHexColor } from '@/lib/brand';
import {
  clampHeroTitleSize,
  DEFAULT_HERO_CONTENT_ORDER,
  extractYouTubeId,
  heroCtaLabel,
  resolveHeroMediaRadiusCss,
  resolveHeroMediaVerticalProps,
  splitHeroFontStyle,
  splitHeroMediaBezelClass,
  splitHeroOuterFrameClass,
  youTubeThumbnailUrl,
} from '@/lib/site-sections';
import type {
  SiteBackgroundStyle,
  SiteHeroBlockSize,
  SiteHeroContent,
  SiteHeroContentBlockKey,
  SiteHeroCtaSize,
  SiteHeroFrameStyle,
  SiteHeroMediaPosition,
  SiteHeroPromoIcon,
  SiteHeroPromoTone,
  SiteHeroSecondaryStyle,
  SiteHeroTitleSize,
  SiteHighlight,
} from '@/lib/types';
import { cn } from '@/lib/utils';

const previewBenefitIcons: Record<string, IconInput> = {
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

const previewCtaIcons: Record<string, IconInput> = {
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

const previewPromoIcons: Record<SiteHeroPromoIcon, IconInput> = {
  tag: Tag,
  flame: Flame,
  sparkles: Sparkles,
  award: Award,
  percent: Percent,
  clock: Clock,
};

const promoToneBox: Record<SiteHeroPromoTone, string> = {
  warm: 'border-amber-400/50 bg-amber-50/90 text-amber-950 dark:border-amber-500/35 dark:bg-amber-950/35 dark:text-amber-100',
  brand: 'border-brand/25 bg-brand-soft text-foreground',
  accent: 'border-(--brand-accent)/35 bg-(--brand-accent)/10 text-foreground',
};

const previewTitleSizeClass: Record<SiteHeroTitleSize, string> = {
  compact: 'text-lg sm:text-xl',
  default: 'text-xl sm:text-2xl',
  large: 'text-2xl sm:text-[1.75rem]',
  display: 'text-[1.65rem] sm:text-[2rem]',
};

const previewCtaSizeClass: Record<SiteHeroCtaSize, string> = {
  sm: 'h-7 px-3 text-[10px]',
  md: 'h-8 px-3.5 text-[11px]',
  lg: 'h-9 px-4 text-xs',
};

const previewHorizontalGridBySize: Record<'right' | 'left', Record<SiteHeroBlockSize, string>> = {
  right: {
    sm: 'lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.78fr)]',
    md: 'lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.95fr)]',
    lg: 'lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.2fr)]',
  },
  left: {
    sm: 'lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.3fr)]',
    md: 'lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.1fr)]',
    lg: 'lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)]',
  },
};

export interface SiteHeroLivePreviewProps {
  hero: SiteHeroContent;
  coverText: { badge: string; title: string; subtitle: string };
  highlights: SiteHighlight[];
  displayName: string;
  tagline: string;
  logoUrl: string;
  primaryColor: string;
  accentColor: string;
  whatsappNumber: string;
  backgroundVariant?: SiteBackgroundStyle;
  type: InstitutionType;
  canEdit: boolean;
  onApplyShowcasePreset: () => void;
}

// Live two-column WYSIWYG preview inside the Split Showcase configurator so admins see layout position,
// block ordering, sizes, theme-adaptive frames (light/dark), icon choices, pill CTAs, and media controls in real time.
export const SiteHeroLivePreview = ({
  hero,
  coverText,
  highlights,
  displayName,
  tagline,
  logoUrl,
  primaryColor,
  accentColor,
  whatsappNumber,
  backgroundVariant = 'grid',
  type,
  canEdit,
  onApplyShowcasePreset,
}: SiteHeroLivePreviewProps): JSX.Element => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [previewScheme, setPreviewScheme] = useState<'auto' | 'light' | 'dark'>('auto');
  const { layout, featureLine, trustLine, promo, primaryCta, secondaryCta, media, slides } = hero;
  const centered = layout.align === 'center';
  const fonts = splitHeroFontStyle(layout.fontStyle);
  const mediaPosition: SiteHeroMediaPosition = layout.mediaPosition ?? 'right';
  const frameStyle: SiteHeroFrameStyle = layout.frameStyle ?? 'none';
  const sectionSize: SiteHeroBlockSize = layout.sectionSize ?? 'md';
  const mediaSize: SiteHeroBlockSize = layout.mediaSize ?? 'md';
  const contentOrder = layout.contentOrder ?? DEFAULT_HERO_CONTENT_ORDER;
  const isHorizontal = mediaPosition === 'right' || mediaPosition === 'left';
  const isMediaFirst = mediaPosition === 'left' || mediaPosition === 'top';
  const mediaVert = resolveHeroMediaVerticalProps(layout.mediaAlign);
  const hasOuterFrame = frameStyle === 'subtle' || frameStyle === 'card';

  const filledHighlights = layout.hideHighlights ? [] : highlights.filter((h) => h.title.trim() || h.text.trim());
  const withIcons = filledHighlights.some((h) => h.icon);
  const solidCards = layout.highlightStyle === 'solid';

  const brandVars: CSSProperties = isHexColor(primaryColor)
    ? ({
        '--brand': primaryColor,
        '--brand-solid': primaryColor,
        '--brand-accent': isHexColor(accentColor) ? accentColor : primaryColor,
        '--brand-soft': `color-mix(in oklab, ${primaryColor} 12%, transparent)`,
        '--hero-name': `linear-gradient(124deg, ${primaryColor} 20%, ${isHexColor(accentColor) ? accentColor : primaryColor} 95%)`,
      } as CSSProperties)
    : {};

  const safeLogo = logoUrl.startsWith('https://') ? cloudinarySized(logoUrl, 256) : '';
  const safeIdx = slides.length > 0 ? slideIdx % slides.length : 0;
  const activeSlide = slides[safeIdx];
  const ytId = activeSlide ? extractYouTubeId(activeSlide.url) : '';
  const isPlayable = Boolean(ytId || activeSlide?.kind === 'video');
  const isSingleImage = slides.length === 1 && activeSlide?.kind === 'image' && !ytId;
  const many = slides.length > 1;
  const showDock = !isSingleImage && media.controlsMode === 'dock' && (many || isPlayable);
  const mediaRadiusCss = resolveHeroMediaRadiusCss(media.radius);
  const thumbUrl = activeSlide ? (ytId ? youTubeThumbnailUrl(ytId) : activeSlide.kind === 'image' && activeSlide.url.startsWith('https://') ? activeSlide.url : activeSlide.posterUrl.startsWith('https://') ? activeSlide.posterUrl : '') : '';
  const rawTitle = coverText.title.trim() || displayName.trim() || 'Tu Institución *Educativa*';
  const effectiveTitleSize = clampHeroTitleSize(rawTitle, layout.titleSize);

  const showPromo = Boolean(promo.enabled && promo.value.trim());
  const ctaLabel = primaryCta.label.trim() || heroCtaLabel[type];
  const CtaIcon = previewCtaIcons[primaryCta.icon] ?? GraduationCap;
  const secIsCustom = secondaryCta.kind === 'custom';
  const showSec = !secondaryCta.hide && (secIsCustom ? Boolean(secondaryCta.label.trim()) : true);
  const secLabel = secondaryCta.label.trim() || (secIsCustom ? 'Más info' : 'WhatsApp');
  const secStyle: SiteHeroSecondaryStyle = secondaryCta.style;
  const SecIcon = secondaryCta.icon ? (previewCtaIcons[secondaryCta.icon] ?? ArrowRight) : null;

  const blocks: Record<SiteHeroContentBlockKey, JSX.Element | null> = {
    badge:
      !layout.hideBadge && (coverText.badge.trim() || tagline.trim()) ? (
        <p key="badge" className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-border bg-background/80 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider [overflow-wrap:anywhere] text-muted-foreground uppercase">
          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-brand" />
          <span className="min-w-0">
            <Highlighted text={coverText.badge.trim() || tagline.trim()} variant="brand" />
          </span>
        </p>
      ) : null,
    title: (
      <h3
        key="title"
        className={cn(
          'max-w-full leading-[1.05] font-bold tracking-tight text-balance [overflow-wrap:anywhere] text-foreground',
          previewTitleSizeClass[effectiveTitleSize],
          layout.titleGradient === 'full' && 'text-gradient',
        )}
        style={fonts.headingFont ? { fontFamily: fonts.headingFont } : undefined}
      >
        {/* Same as the public cover: full gradient keeps the $$marks$$ and blends the *asterisk* runs */}
        {layout.titleGradient === 'full' ? <Highlighted text={rawTitle} markClassName="" /> : <Highlighted text={rawTitle} />}
      </h3>
    ),
    subtitle:
      !layout.hideSubtitle && coverText.subtitle.trim() ? (
        <p key="subtitle" className={cn('max-w-full leading-snug font-medium whitespace-pre-line [overflow-wrap:anywhere] text-foreground/85', layout.subtitleSize === 'sm' ? 'text-xs' : layout.subtitleSize === 'lg' ? 'text-sm' : 'text-[13px]')}>
          <Highlighted text={coverText.subtitle} markClassName="font-bold text-brand" />
        </p>
      ) : null,
    lines:
      (featureLine.enabled && featureLine.text.trim()) || (trustLine.enabled && trustLine.text.trim()) ? (
        <div key="lines" className="space-y-1">
          {featureLine.enabled && featureLine.text.trim() && (
            <p className={cn('flex items-center gap-1.5 text-xs font-semibold text-foreground', centered && 'justify-center')}>
              {featureLine.icon && (
                <span className="inline-flex size-5 shrink-0 items-center justify-center rounded bg-brand-soft text-brand">
                  <MorphIcon icon={previewBenefitIcons[featureLine.icon] ?? Laptop} size={12} />
                </span>
              )}
              <span>
                <Highlighted text={featureLine.text} markClassName="font-bold text-brand" />
              </span>
            </p>
          )}
          {trustLine.enabled && trustLine.text.trim() && (
            <p className={cn('flex items-center gap-1 text-[11px] font-medium text-muted-foreground', centered && 'justify-center')}>
              {trustLine.icon && (
                <span className="text-brand">
                  <MorphIcon icon={previewBenefitIcons[trustLine.icon] ?? Landmark} size={12} />
                </span>
              )}
              <span>
                <Highlighted text={trustLine.text} markClassName="font-bold text-(--brand-accent)" />
              </span>
            </p>
          )}
        </div>
      ) : null,
    promo: showPromo ? (
      <div key="promo" className={cn('inline-flex flex-wrap items-center gap-2 rounded-xl border px-3 py-1.5', promoToneBox[promo.tone])}>
        {promo.icon && (
          <span className="text-amber-700 dark:text-amber-300">
            <MorphIcon icon={previewPromoIcons[promo.icon] ?? Tag} size={12} />
          </span>
        )}
        {promo.label && <span className="text-[10px] font-bold uppercase">{promo.label}</span>}
        {promo.oldValue && <span className="text-[11px] text-rose-500 line-through">{promo.oldValue}</span>}
        <span className="text-base font-extrabold text-brand">{promo.value}</span>
        {promo.note && (promo.noteStyle === 'text' ? <span className="text-[10px] font-bold text-(--brand-accent)">{promo.note}</span> : <span className="pill bg-brand-solid text-[10px] text-white">{promo.note}</span>)}
      </div>
    ) : null,
    highlights:
      filledHighlights.length > 0 ? (
        <ul key="highlights" className="grid grid-cols-1 gap-1.5 pt-1 text-left @[18rem]:grid-cols-2 @[42rem]:grid-cols-4">
          {filledHighlights.map((h, i) => (
            <li key={i} className="flex items-start gap-1.5 rounded-lg border border-border bg-background/90 p-2 shadow-2xs">
              {withIcons && (
                <span className={cn('flex size-6 shrink-0 items-center justify-center rounded-md', solidCards ? 'bg-brand-solid text-white' : 'bg-brand-soft text-brand')}>
                  <MorphIcon icon={previewBenefitIcons[h.icon] ?? Star} size={12} />
                </span>
              )}
              <span className="min-w-0">
                <span className="line-clamp-2 text-[11px] leading-tight font-semibold wrap-break-word text-foreground">
                  <Highlighted text={h.title || 'Destacado'} variant="brand" />
                </span>
                {h.text && (
                  <span className="line-clamp-2 text-[9px] wrap-break-word text-muted-foreground">
                    <Highlighted text={h.text} variant="brand" />
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
      ) : null,
    ctas:
      !layout.hidePrimaryCta || showSec ? (
        <div key="ctas" className={cn('flex flex-wrap items-center gap-2 pt-1', centered && 'justify-center')}>
          {!layout.hidePrimaryCta && (
            <span className={cn('inline-flex items-center gap-1.5 rounded-full bg-brand-solid font-semibold text-white shadow-xs', previewCtaSizeClass[layout.ctaSize])}>
              <MorphIcon icon={CtaIcon} size={13} />
              {ctaLabel}
            </span>
          )}
          {showSec && (
            <span
              title={!secIsCustom && !whatsappNumber.trim() ? 'Agrega el número de WhatsApp en la pestaña Contenido › Contacto para mostrarlo en el sitio público' : undefined}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full font-semibold',
                previewCtaSizeClass[layout.ctaSize],
                secStyle === 'whatsapp' && 'bg-[#25D366] text-white',
                secStyle === 'outline' && 'border border-border bg-background text-foreground',
                secStyle === 'soft' && 'border border-brand/25 bg-brand-soft text-brand',
                !secIsCustom && !whatsappNumber.trim() && 'opacity-65',
              )}
            >
              {secIsCustom ? SecIcon && <MorphIcon icon={SecIcon} size={13} /> : <Image src="/icons/whatsapp-icon.svg" alt="" width={14} height={14} unoptimized className={cn('size-3.5', secStyle === 'whatsapp' && 'brightness-0 invert')} />}
              {secLabel}
            </span>
          )}
        </div>
      ) : null,
  };

  return (
    <div style={brandVars} className="overflow-hidden rounded-2xl border border-border bg-background shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
          <span className="text-xs font-semibold text-foreground">Vista previa en vivo — Dividido con multimedia</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="radiogroup" aria-label="Tema de vista previa" className="flex rounded-lg bg-background p-0.5 text-[11px] border border-border">
            {(
              [
                ['auto', 'Auto'],
                ['light', 'Claro'],
                ['dark', 'Oscuro'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={previewScheme === key}
                onClick={(): void => setPreviewScheme(key)}
                className={cn('rounded-md px-2 py-0.5 font-medium transition-colors', previewScheme === key ? 'bg-brand-soft text-brand' : 'text-muted-foreground hover:text-foreground')}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={!canEdit}
            onClick={onApplyShowcasePreset}
            className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand-soft px-3 py-1 text-xs font-semibold text-brand transition-colors hover:bg-brand/15 disabled:opacity-40"
          >
            <MorphIcon icon={WandSparkles} size={13} />
            Aplicar estilo Showcase
          </button>
        </div>
      </div>

      <div
        className={cn(
          'relative overflow-hidden transition-colors',
          sectionSize === 'sm' ? 'p-3.5' : sectionSize === 'lg' ? 'p-7' : 'p-5',
          previewScheme === 'dark' && 'dark bg-slate-950 text-slate-50',
          previewScheme === 'light' && 'bg-white text-slate-900',
        )}
      >
        <SiteBackdropVisual variant={backgroundVariant} mode="preview" />
        <div
          className={cn(
            'relative z-1 grid gap-6 lg:items-start',
            isHorizontal ? previewHorizontalGridBySize[mediaPosition as 'right' | 'left'][mediaSize] : 'grid-cols-1',
            splitHeroOuterFrameClass[frameStyle],
            hasOuterFrame && 'p-4 sm:p-5',
          )}
        >
          {/* Left / primary text column */}
          <div className={cn('min-w-0 space-y-2.5 overflow-hidden @container', centered && 'text-center')} style={fonts.accentFont ? { fontFamily: fonts.accentFont } : undefined}>
            {contentOrder.map((key) => blocks[key])}
          </div>

          {/* Media column */}
          <div
            style={isHorizontal ? (mediaVert.style as CSSProperties) : undefined}
            className={cn(
              'min-w-0 space-y-2',
              isHorizontal && mediaVert.className,
              isMediaFirst && (isHorizontal ? 'lg:order-first' : 'order-first'),
              !isHorizontal && (mediaSize === 'sm' ? 'mx-auto w-full max-w-sm' : mediaSize === 'lg' ? 'mx-auto w-full max-w-2xl' : 'mx-auto w-full max-w-lg'),
            )}
          >
            <div
              className={splitHeroMediaBezelClass[frameStyle]}
              style={frameStyle !== 'none' ? { borderRadius: `calc(${mediaRadiusCss} + 6px)` } : undefined}
            >
              <div style={{ borderRadius: mediaRadiusCss }} className="relative aspect-video overflow-hidden border border-border bg-surface shadow-sm transition-[border-radius] duration-150">
                {thumbUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- live admin preview thumbnail
                  <img src={thumbUrl} alt={activeSlide?.alt || 'Multimedia'} className="size-full object-cover" />
                ) : activeSlide?.kind === 'video' ? (
                  <div className="flex size-full flex-col items-center justify-center gap-1.5 bg-zinc-900 text-white/80">
                    <MorphIcon icon={Film} size={22} />
                    <span className="text-[11px]">Video directo</span>
                  </div>
                ) : (
                  <div className="flex size-full items-center justify-center p-4 [background:var(--hero-name)]">
                    {safeLogo ? (
                      // eslint-disable-next-line @next/next/no-img-element -- preview of cloudinary URL
                      <img src={safeLogo} alt="Escudo" className="max-h-20 object-contain drop-shadow" />
                    ) : (
                      <span className="text-sm font-semibold text-white">{displayName || 'Portada multimedia'}</span>
                    )}
                  </div>
                )}

                {(ytId || activeSlide?.kind === 'video') && !media.hideCenterPlay && (
                  <span className="pointer-events-none absolute top-1/2 left-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white ring-2 ring-white/40">
                    <MorphIcon icon={Play} size={15} />
                  </span>
                )}

                {safeLogo && media.logoPosition !== 'none' && (
                  <span className={cn('pointer-events-none absolute flex size-8 items-center justify-center rounded-lg bg-background/90 p-1 shadow-xs', media.logoPosition === 'top_left' ? 'top-2 left-2' : slides.length > 1 && !media.hideCounter ? 'top-8 right-2' : 'top-2 right-2')}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- logo preview */}
                    <img src={safeLogo} alt="" className="size-full object-contain" />
                  </span>
                )}

                {slides.length > 1 && !media.hideCounter && (
                  <span className="absolute top-2 right-2 rounded-full bg-brand-solid px-2 py-0.5 text-[10px] font-bold text-white tabular-nums">
                    {safeIdx + 1}/{slides.length}
                  </span>
                )}

                {activeSlide?.caption && (
                  <span className="absolute bottom-2 left-2 max-w-[75%] truncate rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] text-white">{activeSlide.caption}</span>
                )}
              </div>
            </div>

            {showDock && (
              <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-2.5 py-1.5 shadow-2xs">
                {many && (
                  <button
                    type="button"
                    onClick={(): void => setSlideIdx((safeIdx - 1 + slides.length) % slides.length)}
                    className="flex size-6 items-center justify-center rounded-full bg-brand-solid text-white"
                    aria-label="Anterior"
                  >
                    <MorphIcon icon={ChevronLeft} size={12} />
                  </button>
                )}
                {(isPlayable || many) && (
                  <span className="flex size-6 items-center justify-center rounded-full bg-rose-700 text-white">
                    <MorphIcon icon={Pause} size={11} />
                  </span>
                )}
                {isPlayable && (
                  <span className="inline-flex h-6 items-center gap-1 rounded-full bg-brand-solid px-2 text-[10px] font-semibold text-white">
                    <MorphIcon icon={Volume2} size={11} />
                    Silenciar
                  </span>
                )}
                {many && (
                  <span className="flex items-center gap-1 px-1">
                    {slides.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={(): void => setSlideIdx(i)}
                        aria-label={`Elemento ${i + 1}`}
                        className={cn('h-1.5 rounded-full', i === safeIdx ? 'w-3.5 bg-brand-solid' : 'w-1.5 bg-muted-foreground/35')}
                      />
                    ))}
                  </span>
                )}
                {many && (
                  <button
                    type="button"
                    onClick={(): void => setSlideIdx((safeIdx + 1) % slides.length)}
                    className="flex size-6 items-center justify-center rounded-full bg-brand-solid text-white"
                    aria-label="Siguiente"
                  >
                    <MorphIcon icon={ChevronRight} size={12} />
                  </button>
                )}
                <span className="flex size-6 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <MorphIcon icon={Maximize} size={11} />
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {!secondaryCta.hide && secondaryCta.kind === 'whatsapp' && !whatsappNumber.trim() && (
        <p className="border-t border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-900 dark:text-amber-200">
          Aviso: el botón de WhatsApp aún no se muestra en la portada pública porque falta ingresar un número de WhatsApp válido en Contacto o debajo en «Botón secundario / WhatsApp».
        </p>
      )}
    </div>
  );
};
