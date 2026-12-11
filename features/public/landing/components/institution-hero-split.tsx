import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties, JSX, ReactNode } from 'react';
import {
  ArrowRight,
  Award,
  CalendarDays,
  Clock,
  Flame,
  GraduationCap,
  Landmark,
  Laptop,
  LogIn,
  MessageCircle,
  PenLine,
  Percent,
  Phone,
  Send,
  Sparkles,
  Star,
  Tag,
} from 'lucide';
import type { IconInput } from 'morphicons/react';
import { MorphIcon } from '@/components/ui/morph-icon';
import { cloudinarySized } from '@/lib/brand';
import { revealDelay } from '@/lib/reveal';
import {
  clampHeroTitleSize,
  DEFAULT_HERO_CONTENT_ORDER,
  heroCtaLabel,
  resolveHeroMediaRadiusCss,
  resolveHeroMediaVerticalProps,
  SITE_HREF,
  splitHeroFontStyle,
  splitHeroMediaBezelClass,
  splitHeroOuterFrameClass,
  splitHeroSubtitleClass,
  splitHeroTitleClass,
} from '@/lib/site-sections';
import type {
  SiteBackgroundStyle,
  SiteConfig,
  SiteHeroBlockSize,
  SiteHeroContentBlockKey,
  SiteHeroCtaSize,
  SiteHeroFrameStyle,
  SiteHeroHighlightStyle,
  SiteHeroMediaPosition,
  SiteHeroPromoTone,
  SiteHeroSecondaryStyle,
  SiteHeroSlide,
  SiteHighlight,
} from '@/lib/types';
import { cn } from '@/lib/utils';
import { benefitIcons } from '../data/benefit-icons';
import { HeroShowcaseMedia } from './hero-showcase-media';
import { Highlighted } from './highlighted';

const ctaIcons: Record<string, IconInput> = {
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

const promoIcons: Record<string, IconInput> = {
  tag: Tag,
  flame: Flame,
  sparkles: Sparkles,
  award: Award,
  percent: Percent,
  clock: Clock,
};

const promoToneStyles: Record<SiteHeroPromoTone, string> = {
  warm: 'border-amber-400/50 bg-amber-50/90 text-amber-950 dark:border-amber-500/35 dark:bg-amber-950/35 dark:text-amber-100',
  brand: 'border-brand/25 bg-brand-soft text-foreground',
  accent: 'border-(--brand-accent)/30 bg-(--brand-accent)/10 text-foreground',
};

const secondaryCtaStyles: Record<SiteHeroSecondaryStyle, string> = {
  whatsapp: 'inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] font-semibold text-white shadow-sm transition-colors hover:bg-[#1ebe5d] focus-visible:ring-3 focus-visible:ring-[#25D366]/45 focus-visible:outline-none',
  outline: 'btn-alt rounded-full',
  soft: 'inline-flex items-center justify-center gap-2 rounded-full border border-brand/20 bg-brand-soft font-semibold text-brand transition-colors hover:bg-brand/15 focus-visible:ring-3 focus-visible:ring-brand/30 focus-visible:outline-none',
};

const ctaSizes: Record<SiteHeroCtaSize, string> = {
  sm: 'h-10 px-5 text-sm',
  md: 'h-12 px-6 text-base',
  lg: 'h-13 px-7 text-base md:text-lg',
};

const sectionPaddingBySize: Record<SiteHeroBlockSize, string> = {
  sm: 'py-6 lg:py-8',
  md: 'pt-8 pb-12 lg:pt-10 lg:pb-16',
  lg: 'pt-12 pb-16 lg:pt-16 lg:pb-24',
};

const framePaddingBySize: Record<SiteHeroBlockSize, string> = {
  sm: 'p-4 md:p-6 lg:p-7',
  md: 'p-6 md:p-8 lg:p-9',
  lg: 'p-7 md:p-10 lg:p-12',
};

const gridGapBySize: Record<SiteHeroBlockSize, string> = {
  sm: 'gap-5 lg:gap-8',
  md: 'gap-7 lg:gap-10',
  lg: 'gap-10 lg:gap-14',
};

const stackGapBySize: Record<SiteHeroBlockSize, string> = {
  sm: 'space-y-3',
  md: 'space-y-4',
  lg: 'space-y-5',
};

const horizontalGridBySize: Record<'right' | 'left', Record<SiteHeroBlockSize, string>> = {
  right: {
    sm: 'lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.78fr)]',
    md: 'lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]',
    lg: 'lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.22fr)]',
  },
  left: {
    sm: 'lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.3fr)]',
    md: 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]',
    lg: 'lg:grid-cols-[minmax(0,1.22fr)_minmax(0,0.9fr)]',
  },
};

const verticalMediaWidthBySize: Record<SiteHeroBlockSize, string> = {
  sm: 'mx-auto w-full max-w-xl',
  md: 'mx-auto w-full max-w-3xl',
  lg: 'mx-auto w-full max-w-5xl',
};

// Container-aware highlight card grid so 4 cards form a spacious 2x2 grid in split mode and 4 across when stacked
const highlightGrid: Record<number, string> = {
  1: 'grid-cols-1 max-w-md',
  2: 'grid-cols-1 @[20rem]:grid-cols-2',
  3: 'grid-cols-1 @[20rem]:grid-cols-2 @[38rem]:grid-cols-3',
  4: 'grid-cols-1 @[20rem]:grid-cols-2 @[46rem]:grid-cols-4',
};

const HighlightCards = ({ items, style, centered, size = 'md' }: { items: SiteHighlight[]; style: SiteHeroHighlightStyle; centered: boolean; size?: SiteHeroBlockSize }): JSX.Element => {
  // Icons only when dirección chose at least one; the others then take a neutral star so the cards line up
  const withIcons = items.some(({ icon }) => icon);
  const solid = style === 'solid';
  const cardPad = size === 'sm' ? 'p-2.5' : size === 'lg' ? 'p-4' : 'p-3';
  const iconBox = size === 'sm' ? 'size-8' : size === 'lg' ? 'size-10' : 'size-9';
  const titleCls = size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm';
  return (
    <ul data-reveal style={revealDelay(240)} className={cn('grid gap-3', highlightGrid[items.length], centered && items.length === 1 && 'mx-auto')}>
      {items.map(
        ({ title, text, icon }, i): JSX.Element => (
          <li key={`${title}-${i}`} className={cn('flex items-start gap-2.5 rounded-(--site-radius-sm) border border-(--site-card-border) bg-(--site-card) text-left shadow-(--site-shadow)', cardPad)}>
            {withIcons && (
              <span aria-hidden="true" className={cn('flex shrink-0 items-center justify-center rounded-(--site-radius-sm)', iconBox, solid ? 'bg-brand-solid text-white' : 'bg-brand-soft text-brand')}>
                <MorphIcon icon={benefitIcons[icon] ?? Star} size={size === 'sm' ? 15 : 17} />
              </span>
            )}
            <span className="min-w-0">
              <span className={cn('block leading-snug font-semibold wrap-break-word text-foreground', titleCls)}>
                <Highlighted text={title} variant="brand" />
              </span>
              {text && (
                <span className="mt-0.5 block text-xs leading-4 wrap-break-word text-muted-foreground">
                  <Highlighted text={text} variant="brand" />
                </span>
              )}
            </span>
          </li>
        ),
      )}
    </ul>
  );
};

// A button's destination: internal paths and anchors stay in the tab, https addresses open apart
const CtaLink = ({ href, className, children }: { href: string; className: string; children: ReactNode }): JSX.Element =>
  href.startsWith('https://') ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  ) : (
    <Link href={href} className={className}>
      {children}
    </Link>
  );

// Split cover of an institution's home (design.variants.hero = split_showcase): structured value proposition, promo,
// highlight cards and dual CTAs on one side; rich multimedia player (images, direct videos or YouTube) on the other.
export const InstitutionHeroSplit = ({ site }: { site: SiteConfig }): JSX.Element => {
  const brand = site.brand;
  const hero = brand?.hero;
  const logo = brand?.logoUrl ? cloudinarySized(brand.logoUrl, 640) : '';
  const layout = hero?.layout;
  const centered = layout?.align === 'center';
  const bgVariant = (brand?.design.variants.background as SiteBackgroundStyle | undefined) ?? 'grid';
  const fonts = splitHeroFontStyle(layout?.fontStyle);
  const rawTitle = hero?.title || site.name;
  const effectiveTitleSize = clampHeroTitleSize(rawTitle, layout?.titleSize ?? 'default');
  const titleSizeClass = splitHeroTitleClass[effectiveTitleSize];
  const subtitleSizeClass = splitHeroSubtitleClass[layout?.subtitleSize ?? 'md'];
  const ctaSizeClass = ctaSizes[layout?.ctaSize ?? 'md'];
  const mediaPosition: SiteHeroMediaPosition = layout?.mediaPosition ?? 'right';
  const frameStyle: SiteHeroFrameStyle = layout?.frameStyle ?? 'none';
  const sectionSize: SiteHeroBlockSize = layout?.sectionSize ?? 'md';
  const mediaSize: SiteHeroBlockSize = layout?.mediaSize ?? 'md';
  const isHorizontal = mediaPosition === 'right' || mediaPosition === 'left';
  const isMediaFirst = mediaPosition === 'left' || mediaPosition === 'top';
  const mediaVert = resolveHeroMediaVerticalProps(layout?.mediaAlign);
  const hasOuterFrame = frameStyle === 'subtle' || frameStyle === 'card';
  const contentOrder = layout?.contentOrder ?? DEFAULT_HERO_CONTENT_ORDER;

  const highlights = layout?.hideHighlights ? [] : (hero?.highlights ?? []);
  const promo = hero?.promo;
  const showPromo = Boolean(promo?.enabled && promo.value.trim());
  const showBadge = !layout?.hideBadge && Boolean(hero?.badge || site.tagline);
  const subtitleText = hero?.subtitle || site.description;
  const showSubtitle = !layout?.hideSubtitle && Boolean(subtitleText);
  const featureLine = hero?.featureLine;
  const showFeatureLine = Boolean(featureLine?.enabled && featureLine.text.trim());
  const trustLine = hero?.trustLine;
  const showTrustLine = Boolean(trustLine?.enabled && trustLine.text.trim());

  // Main button: dirección's own, else the enrollment block of this home (or the contact page when it has none)
  const enrollment = brand?.sections.enrollment;
  const defaultHref = enrollment?.enabled && enrollment.items.length > 0 ? '#matricula' : '/contact';
  const ownHref = hero?.primaryCta.href.trim() ?? '';
  const ctaHref = ownHref && SITE_HREF.test(ownHref) ? ownHref : defaultHref;
  const ctaLabel = hero?.primaryCta.label.trim() || heroCtaLabel[site.institutionType];
  const ctaIcon = ctaIcons[hero?.primaryCta.icon ?? ''] ?? (ctaHref === '/contact' ? Send : GraduationCap);

  // Secondary button: WhatsApp (only if institution has its own number) or custom link
  const sec = hero?.secondaryCta;
  const whatsappUrl = site.whatsapp.number ? `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(site.whatsapp.message)}` : '';
  const secIsCustom = sec?.kind === 'custom';
  const secCustomHref = sec?.href.trim() ?? '';
  const secValidCustom = secIsCustom && Boolean(sec?.label.trim()) && Boolean(secCustomHref) && SITE_HREF.test(secCustomHref);
  const showSecondary = !sec?.hide && (secIsCustom ? secValidCustom : Boolean(whatsappUrl));
  const secLabel = secIsCustom ? (sec?.label.trim() ?? '') : sec?.label.trim() || 'WhatsApp';
  const secStyle: SiteHeroSecondaryStyle = sec?.style ?? 'whatsapp';
  const secIcon = sec?.icon ? (ctaIcons[sec.icon] ?? ArrowRight) : null;

  // Media: dirección's slides, else the uploaded cover image, else the brand card below
  const slides: SiteHeroSlide[] = hero?.slides.length ? hero.slides : brand?.heroUrl ? [{ kind: 'image', url: brand.heroUrl, alt: `Portada de ${site.name}`, posterUrl: '', caption: '' }] : [];
  const mediaRadiusCss = resolveHeroMediaRadiusCss(hero?.media.radius);

  const blocks: Record<SiteHeroContentBlockKey, JSX.Element | null> = {
    badge: showBadge ? (
      <p key="badge" data-reveal className={cn('inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-background/70 px-3 py-1 text-xs font-semibold tracking-wider [overflow-wrap:anywhere] text-muted-foreground uppercase backdrop-blur-sm')}>
        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-brand" />
        <span className="min-w-0">
          <Highlighted text={hero?.badge || site.tagline} variant="brand" />
        </span>
      </p>
    ) : null,
    title: (
      <h1
        key="title"
        id="hero-title"
        data-reveal
        style={{ ...revealDelay(60), ...(fonts.headingFont ? { fontFamily: fonts.headingFont } : {}) }}
        className={cn('max-w-full leading-[1.04] font-bold tracking-[-0.03em] text-balance [overflow-wrap:anywhere] text-(--site-hero-text,var(--foreground))', titleSizeClass, layout?.titleGradient === 'full' && 'text-gradient')}
      >
        {/* Full gradient: the *asterisk* runs blend into the title's own gradient (empty class), but the $$marks$$ keep
            their look, since the editor promises them in every site text */}
        {layout?.titleGradient === 'full' ? <Highlighted text={rawTitle} markClassName="" /> : <Highlighted text={rawTitle} />}
      </h1>
    ),
    subtitle: showSubtitle ? (
      <p key="subtitle" data-reveal style={revealDelay(110)} className={cn('max-w-xl font-medium whitespace-pre-line text-pretty [overflow-wrap:anywhere] text-(--site-hero-text,var(--foreground))', subtitleSizeClass, centered && 'mx-auto')}>
        <Highlighted text={subtitleText} markClassName="font-bold text-brand" />
      </p>
    ) : null,
    lines:
      showFeatureLine || showTrustLine ? (
        <div key="lines" className="space-y-1.5">
          {showFeatureLine && featureLine && (
            <p data-reveal style={revealDelay(140)} className={cn('flex max-w-full items-center gap-2 text-base font-semibold [overflow-wrap:anywhere] text-foreground md:text-lg', centered ? 'justify-center' : 'justify-start')}>
              {featureLine.icon && (
                <span aria-hidden="true" className="inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand">
                  <MorphIcon icon={benefitIcons[featureLine.icon] ?? Laptop} size={16} />
                </span>
              )}
              <span className="min-w-0">
                <Highlighted text={featureLine.text} markClassName="font-bold text-brand" />
              </span>
            </p>
          )}
          {showTrustLine && trustLine && (
            <p data-reveal style={revealDelay(160)} className={cn('flex max-w-full items-center gap-1.5 text-sm font-medium [overflow-wrap:anywhere] text-muted-foreground md:text-base', centered ? 'justify-center' : 'justify-start')}>
              {trustLine.icon && (
                <span aria-hidden="true" className="inline-flex shrink-0 text-brand">
                  <MorphIcon icon={benefitIcons[trustLine.icon] ?? Landmark} size={15} />
                </span>
              )}
              <span className="min-w-0">
                <Highlighted text={trustLine.text} markClassName="font-bold text-(--brand-accent)" />
              </span>
            </p>
          )}
        </div>
      ) : null,
    promo:
      showPromo && promo ? (
        <p key="promo" data-reveal style={revealDelay(190)} className={cn('inline-flex max-w-full flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl border px-4 py-2.5 shadow-xs', promoToneStyles[promo.tone ?? 'warm'])}>
          {promo.icon && promoIcons[promo.icon] && (
            <span aria-hidden="true" className="text-amber-700 dark:text-amber-300">
              <MorphIcon icon={promoIcons[promo.icon]} size={15} />
            </span>
          )}
          {promo.label && <span className="text-xs font-extrabold tracking-[0.1em] uppercase">{promo.label}</span>}
          {promo.oldValue && (
            <span className="text-sm font-medium text-rose-500/80 line-through dark:text-rose-400">
              <span className="sr-only">Antes: </span>
              {promo.oldValue}
            </span>
          )}
          <span className="text-2xl font-extrabold tracking-tight text-brand">
            {promo.oldValue && <span className="sr-only">Ahora: </span>}
            {promo.value}
          </span>
          {promo.note && (promo.noteStyle === 'text' ? <span className="text-xs font-bold text-(--brand-accent)">{promo.note}</span> : <span className="pill bg-brand-solid text-white">{promo.note}</span>)}
        </p>
      ) : null,
    highlights: highlights.length > 0 ? <HighlightCards key="highlights" items={highlights} style={layout?.highlightStyle ?? 'soft'} centered={centered} size={sectionSize} /> : null,
    ctas:
      !layout?.hidePrimaryCta || showSecondary ? (
        <div key="ctas" data-reveal style={revealDelay(280)} className={cn('flex flex-wrap gap-3 pt-1', centered && 'justify-center')}>
          {!layout?.hidePrimaryCta && (
            <CtaLink href={ctaHref} className={cn('btn-brand rounded-full shadow-sm', ctaSizeClass)}>
              <MorphIcon icon={ctaIcon} size={18} />
              <span>{ctaLabel}</span>
            </CtaLink>
          )}
          {showSecondary &&
            (secIsCustom ? (
              <CtaLink href={secCustomHref} className={cn(secondaryCtaStyles[secStyle], ctaSizeClass)}>
                {secIcon && <MorphIcon icon={secIcon} size={18} />}
                <span>{secLabel}</span>
              </CtaLink>
            ) : (
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={cn(secondaryCtaStyles[secStyle], ctaSizeClass)}>
                <Image src="/icons/whatsapp-icon.svg" alt="" width={20} height={20} unoptimized className={cn('size-5', secStyle === 'whatsapp' && 'brightness-0 invert')} />
                <span>{secLabel}</span>
              </a>
            ))}
        </div>
      ) : null,
  };

  return (
    <section aria-labelledby="hero-title" className={cn('relative isolate overflow-hidden px-6 md:px-8', sectionPaddingBySize[sectionSize])}>
      {bgVariant !== 'none' && <div aria-hidden="true" className="absolute inset-0 -z-1 bg-[radial-gradient(ellipse_at_85%_0%,var(--brand-soft),transparent_55%)]" />}
      <div
        className={cn(
          'mx-auto grid w-full max-w-[84rem] lg:items-start',
          gridGapBySize[sectionSize],
          isHorizontal ? horizontalGridBySize[mediaPosition as 'right' | 'left'][mediaSize] : 'grid-cols-1',
          splitHeroOuterFrameClass[frameStyle],
          hasOuterFrame && framePaddingBySize[sectionSize],
        )}
      >
        <div className={cn('min-w-0 overflow-hidden @container', stackGapBySize[sectionSize], centered && 'text-center')} style={fonts.accentFont ? { fontFamily: fonts.accentFont } : undefined}>
          {contentOrder.map((key) => blocks[key])}
        </div>

        <div
          data-reveal
          style={{ ...revealDelay(160), ...(isHorizontal ? mediaVert.style : {}) } as CSSProperties}
          className={cn(
            'min-w-0',
            isHorizontal && mediaVert.className,
            isMediaFirst && (isHorizontal ? 'lg:order-first' : 'order-first'),
            !isHorizontal && verticalMediaWidthBySize[mediaSize],
          )}
        >
          <div
            className={splitHeroMediaBezelClass[frameStyle]}
            style={frameStyle !== 'none' ? { borderRadius: `calc(${mediaRadiusCss} + 6px)` } : undefined}
          >
            {slides.length > 0 ? (
              <HeroShowcaseMedia slides={slides} logo={logo} name={site.name} config={hero?.media} />
            ) : (
              // Nothing uploaded yet: the brand card (logo over the brand gradient), never an empty frame
              <div style={{ borderRadius: mediaRadiusCss }} className="relative flex aspect-video flex-col items-center justify-center gap-4 overflow-hidden p-8 shadow-(--site-shadow) [background:var(--hero-name)] lg:aspect-[16/10]">
                <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgb(255_255_255/0.22),transparent_55%)]" />
                {logo ? (
                  // eslint-disable-next-line @next/next/no-img-element -- external logo, already sized by Cloudinary
                  <img src={logo} alt={`Escudo de ${site.name}`} className="relative w-[min(45%,13rem)] drop-shadow-2xl" />
                ) : (
                  <span className="relative text-center text-3xl font-semibold tracking-tight text-balance text-white drop-shadow md:text-4xl">{site.name}</span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
