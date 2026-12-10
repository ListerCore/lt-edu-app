import Link from 'next/link';
import type { JSX, ReactNode } from 'react';
import { ArrowRight, Check, MessageCircle, Star } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import { benefitIcons } from '@/features/public/landing/data/benefit-icons';
import { SiteImage } from '@/features/public/landing/components/site-image';
import { aboutKindInfo, type SiteAboutImageCaption } from '@/lib/site-about';
import { cn } from '@/lib/utils';
import type { SiteConfig } from '@/lib/types';
import type { SiteAboutItem, SiteAboutSection } from '../types';

// Shared pieces of the /about blocks: rich text, headings, buttons, captioned pictures, check lists and timelines

// Icon of a card: one of the benefit icons, or the star when the key is unknown
export const iconOf = (key: string): typeof Star => (benefitIcons[key] as typeof Star | undefined) ?? Star;

// WhatsApp chat of the institution, or '' without a number
export const whatsappHref = (site: SiteConfig): string => (site.whatsapp.number ? `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(site.whatsapp.message)}` : '');

// External links open in a new tab; site paths and anchors stay in it
export const linkProps = (href: string): { target?: string; rel?: string } => (href.startsWith('https://') ? { target: '_blank', rel: 'noopener noreferrer' } : {});

// Text where *asterisks* mark words in the brand color (the editor explains it); the rest stays plain
export const Rich = ({ text }: { text: string }): JSX.Element => (
  <>
    {text.split(/(\*[^*]+\*)/g).map((part, i) =>
      /^\*[^*]+\*$/.test(part) ? (
        <strong key={i} className="about-accent font-bold text-brand">
          {part.slice(1, -1)}
        </strong>
      ) : (
        part
      ),
    )}
  </>
);

// Heading of every block: the big faded number, the eyebrow, the title and the subtitle
export const Heading = ({ id, index, section, center = false }: { id: string; index: number; section: SiteAboutSection; center?: boolean }): JSX.Element => (
  <header className={cn('relative', center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl')}>
    <span aria-hidden="true" className={cn('about-num pointer-events-none block text-6xl leading-none font-black tracking-tight text-foreground/[0.07] select-none md:text-7xl', center ? 'mb-1' : 'absolute -top-3 -left-1 md:-left-3')}>
      {String(index).padStart(2, '0')}
    </span>
    <div className={cn(!center && 'relative pl-0 md:pl-20')}>
      <p className="text-xs font-semibold tracking-[0.18em] text-brand uppercase">{section.eyebrow || aboutKindInfo(section.kind).label}</p>
      <h2 id={`${id}-title`} className="mt-2 text-3xl font-bold tracking-tight text-balance text-foreground md:text-4xl">
        {section.title || aboutKindInfo(section.kind).label}
      </h2>
      {section.subtitle && (
        <p className="mt-3 text-base leading-7 text-pretty text-muted-foreground">
          <Rich text={section.subtitle} />
        </p>
      )}
    </div>
  </header>
);

// Main and secondary buttons; an empty secondary destination opens WhatsApp. primaryHref overrides the main one
export const Ctas = ({ section, site, center = false, primaryHref }: { section: Pick<SiteAboutSection, 'ctaLabel' | 'ctaHref' | 'secondaryCtaLabel' | 'secondaryCtaHref'>; site: SiteConfig; center?: boolean; primaryHref?: string }): JSX.Element | null => {
  const mainHref = primaryHref || section.ctaHref;
  const secondaryHref = section.secondaryCtaHref || whatsappHref(site);
  const main = Boolean(section.ctaLabel && mainHref);
  const second = Boolean(section.secondaryCtaLabel && secondaryHref);
  if (!main && !second) return null;
  return (
    <div className={cn('mt-6 flex flex-wrap gap-3', center && 'justify-center')}>
      {main && (
        <Link href={mainHref} {...linkProps(mainHref)} className="btn-brand">
          {section.ctaLabel}
          <MorphIcon icon={ArrowRight} size={16} />
        </Link>
      )}
      {second && (
        <Link href={secondaryHref} {...linkProps(secondaryHref)} className="btn-alt">
          {!section.secondaryCtaHref && <MorphIcon icon={MessageCircle} size={16} />}
          {section.secondaryCtaLabel}
        </Link>
      )}
    </div>
  );
};

// Round seal over a picture (N.º 1 · de la región)
export const Seal = ({ badge, note, className }: { badge: string; note: string; className?: string }): JSX.Element => (
  <span className={cn('flex size-28 flex-col items-center justify-center rounded-full border-4 border-white/80 bg-[radial-gradient(circle_at_30%_25%,#fde68a,#d4a017_60%,#a16207)] text-center text-slate-900 shadow-[0_18px_40px_-16px_rgb(0_0_0/0.55)] md:size-32', className)}>
    <span className="text-2xl leading-none font-black md:text-3xl">{badge}</span>
    {note && <span className="mt-1 max-w-[80%] text-[9px] leading-tight font-bold tracking-wider uppercase md:text-[10px]">{note}</span>}
  </span>
);

// A block's picture with its overlay (pill, title, line) and optional seal; nothing without a picture
export const CaptionedPicture = ({ src, alt, caption, className, sealClassName }: { src: string; alt: string; caption: SiteAboutImageCaption; className?: string; sealClassName?: string }): JSX.Element | null => {
  if (!src) return null;
  const overlay = caption.tag || caption.title || caption.text;
  return (
    <figure className={cn('relative', className)}>
      <div className="overflow-hidden rounded-3xl shadow-[0_30px_70px_-40px_rgb(0_0_0/0.5)]">
        <SiteImage src={src} alt={alt} className="aspect-4/3 rounded-none" />
        {overlay && (
          <figcaption className="absolute inset-x-0 bottom-0 rounded-b-3xl bg-linear-to-t from-black/80 via-black/45 to-transparent px-5 pt-16 pb-5 text-white">
            {caption.tag && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase backdrop-blur-sm">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-red-500" />
                {caption.tag}
              </span>
            )}
            {caption.title && <p className="mt-2 text-lg font-bold">{caption.title}</p>}
            {caption.text && <p className="mt-0.5 text-sm text-white/85">{caption.text}</p>}
          </figcaption>
        )}
      </div>
      {caption.badge && <Seal badge={caption.badge} note={caption.badgeNote} className={cn('absolute -top-6 -right-3 md:-right-6', sealClassName)} />}
    </figure>
  );
};

// Check list: cards in two columns (grid) or a compact list
export const Bullets = ({ items, variant = 'cards' }: { items: string[]; variant?: 'cards' | 'list' }): JSX.Element | null => {
  if (items.length === 0) return null;
  if (variant === 'list') {
    return (
      <ul className="mt-5 space-y-2">
        {items.map((b, i) => (
          <li key={i} className="flex items-start gap-2.5 text-sm text-foreground/85">
            <span aria-hidden="true" className="mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full bg-brand-solid text-white">
              <MorphIcon icon={Check} size={11} />
            </span>
            {b}
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="mt-6 grid gap-3 sm:grid-cols-2">
      {items.map((b, i) => (
        <li key={i} className="flex items-start gap-2.5 rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground">
          <MorphIcon icon={Check} size={15} className="mt-0.5 shrink-0 text-brand" />
          {b}
        </li>
      ))}
    </ul>
  );
};

// Vertical timeline: year pill, title and line, joined by a rail
export const Timeline = ({ title, items }: { title: string; items: SiteAboutItem[] }): JSX.Element | null => {
  if (items.length === 0) return null;
  return (
    <div className="rounded-3xl border border-border bg-surface/70 p-6">
      {title && <p className="text-xs font-bold tracking-[0.18em] text-muted-foreground uppercase">{title}</p>}
      <ol className="mt-5">
        {items.map((it, i) => (
          <li key={i} className="relative flex gap-4 pb-6 last:pb-0">
            {i < items.length - 1 && <span aria-hidden="true" className="absolute top-8 bottom-0 left-8 w-0.5 bg-brand/30" />}
            <span className="relative flex h-8 w-16 shrink-0 items-center justify-center rounded-full bg-brand-solid text-xs font-bold text-white">{it.value}</span>
            <div className="min-w-0 pt-1">
              <p className="text-sm font-bold text-foreground">{it.title}</p>
              {it.text && <p className="mt-0.5 text-sm text-muted-foreground">{it.text}</p>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
};

// Card with an icon or a photo, a title and a text (advantages, mission)
export const IconCard = ({ it }: { it: SiteAboutItem }): JSX.Element => (
  <li className="overflow-hidden rounded-(--site-radius,1rem) border border-border bg-background transition-shadow hover:shadow-[0_18px_40px_-28px_rgb(0_0_0/0.35)]">
    {it.imageUrl && <SiteImage src={it.imageUrl} alt={it.title} className="aspect-16/10 rounded-none" />}
    <div className="p-6">
      {!it.imageUrl && (
        <span className="mb-4 flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand" aria-hidden="true">
          <MorphIcon icon={iconOf(it.icon)} size={20} />
        </span>
      )}
      <h3 className="text-base font-semibold text-foreground">{it.title}</h3>
      {it.text && <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{it.text}</p>}
    </div>
  </li>
);

// Paragraphs of a long text (a blank line splits them)
export const Paragraphs = ({ text, className }: { text: string; className?: string }): ReactNode =>
  text
    .split(/\n{2,}/)
    .filter((p) => p.trim())
    .map((p, i) => (
      <p key={i} className={cn('mb-4 text-base leading-8 text-pretty text-foreground/80', className)}>
        <Rich text={p} />
      </p>
    ));
