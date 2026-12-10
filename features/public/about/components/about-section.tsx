import Link from 'next/link';
import type { JSX, ReactNode } from 'react';
import { ArrowRight, Clock, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import { SiteImage } from '@/features/public/landing/components/site-image';
import { escaleHrefOf } from '@/lib/site-about';
import { cn } from '@/lib/utils';
import type { AboutSectionProps } from '../types';
import { Bullets, CaptionedPicture, Ctas, Heading, IconCard, iconOf, linkProps, Paragraphs, Rich, Seal, Timeline, whatsappHref } from './about-parts';

// The body of each kind of block
const bodyOf = ({ section, site, mapEmbedUrl }: AboutSectionProps): ReactNode => {
  const items = section.items;
  switch (section.kind) {
    case 'intro': {
      // Left: highlighted sentence, paragraphs, checks and figures. Right: captioned photo and the timeline
      const aside = section.imageUrl || section.sideItems.length > 0;
      return (
        <div className={cn('mt-10 grid items-start gap-10', aside && 'lg:grid-cols-[1.15fr_1fr]')}>
          <div>
            {section.lead && (
              <p className="mb-6 border-l-4 border-brand pl-5 text-xl leading-9 text-pretty text-foreground md:text-[1.35rem]">
                <Rich text={section.lead} />
              </p>
            )}
            <Paragraphs text={section.body} />
            <Bullets items={section.bullets} />
            {items.length > 0 && (
              <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {items.map((it, i) => (
                  <div key={i} className="rounded-xl border border-border bg-surface px-4 py-3">
                    <dt className="sr-only">{it.title}</dt>
                    <dd className="text-2xl font-bold text-brand">{it.value}</dd>
                    <dd className="text-xs text-muted-foreground">{it.title}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          {aside && (
            <div className="space-y-6">
              <CaptionedPicture src={section.imageUrl} alt={section.imageCaption.title || section.title || 'Nuestra institución'} caption={section.imageCaption} />
              <Timeline title={section.sideTitle} items={section.sideItems} />
            </div>
          )}
        </div>
      );
    }
    case 'advantages':
    case 'mission': {
      const f = section.feature;
      const featured = section.kind === 'advantages' && (section.imageUrl || f.title || f.text);
      return (
        <>
          {featured && (
            <div className="mt-10 grid items-center gap-10 rounded-[2rem] border border-amber-200/70 bg-linear-to-br from-amber-50/80 via-background to-background p-5 md:p-8 lg:grid-cols-2 dark:border-amber-500/20 dark:from-amber-500/5">
              {section.imageUrl ? (
                <CaptionedPicture src={section.imageUrl} alt={f.title || section.title} caption={{ ...section.imageCaption, tag: '', title: '', text: '' }} sealClassName="-top-4 -right-2 md:-right-4" />
              ) : (
                section.imageCaption.badge && <Seal badge={section.imageCaption.badge} note={section.imageCaption.badgeNote} className="mx-auto" />
              )}
              <div>
                {f.eyebrow && <p className="text-xs font-bold tracking-[0.16em] text-brand uppercase">{f.eyebrow}</p>}
                {f.title && <h3 className="mt-2 text-2xl font-bold tracking-tight text-balance text-foreground md:text-3xl">{f.title}</h3>}
                {f.text && (
                  <p className="mt-3 text-base leading-7 text-pretty text-muted-foreground">
                    <Rich text={f.text} />
                  </p>
                )}
                <Bullets items={f.bullets} variant="list" />
                {f.linkLabel && f.linkHref && (
                  <Link href={f.linkHref} {...linkProps(f.linkHref)} className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:underline">
                    {f.linkLabel} <MorphIcon icon={ArrowRight} size={15} />
                  </Link>
                )}
              </div>
            </div>
          )}
          {section.kind === 'mission' && section.imageUrl && <SiteImage src={section.imageUrl} alt={section.title} className="mt-10 aspect-21/9 rounded-3xl" />}
          {items.length > 0 && (
            <ul className={cn('mt-10 grid gap-5 sm:grid-cols-2', section.kind === 'mission' ? 'lg:grid-cols-3' : 'lg:grid-cols-4')}>
              {items.map((it, i) => (
                <IconCard key={i} it={it} />
              ))}
            </ul>
          )}
          {section.kind === 'mission' && <Bullets items={section.bullets} />}
        </>
      );
    }
    case 'registry': {
      // Without its own destination the verify button opens the ESCALE record of the "Código modular" row
      const verifyHref = section.ctaHref || escaleHrefOf(items);
      const code = items.find((it) => /c[oó]digo/i.test(it.title)) ?? items[0];
      return (
        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1.3fr_1fr]">
          <dl className="overflow-hidden rounded-2xl border border-border bg-background">
            {items.map((it, i) => (
              <div key={i} className={cn('flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 py-3.5', i % 2 === 1 && 'bg-surface', i > 0 && 'border-t border-border')}>
                <dt className="text-sm font-medium text-muted-foreground">{it.title}</dt>
                <dd className={cn('text-right text-sm font-semibold text-foreground', /^\d+$/.test(it.value) && 'text-lg font-bold text-brand')}>{it.value || '—'}</dd>
              </div>
            ))}
          </dl>
          <aside className="overflow-hidden rounded-2xl border border-border bg-background shadow-[0_24px_64px_-40px_rgb(0_0_0/0.35)]">
            {section.imageUrl && (
              <div className="flex justify-center border-b border-border bg-surface p-4">
                <SiteImage src={section.imageUrl} alt="Logo de la entidad que autoriza" className="aspect-auto h-14 w-auto rounded-none object-contain" />
              </div>
            )}
            <div className="p-6 text-center">
              <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-brand-solid text-white" aria-hidden="true">
                <MorphIcon icon={ShieldCheck} size={28} />
              </span>
              <p className="mt-4 text-lg font-bold text-foreground">{section.body || 'Institución autorizada'}</p>
              {code?.value && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {code.title} <strong className="text-lg text-brand">{code.value}</strong>
                </p>
              )}
              <Ctas section={section} site={site} primaryHref={verifyHref} center />
            </div>
          </aside>
        </div>
      );
    }
    case 'gallery':
      // Mosaic: the first photo takes two rows and two columns
      return items.length > 0 ? (
        <ul className="mt-10 grid auto-rows-[11rem] grid-cols-2 gap-4 md:auto-rows-[13rem] md:grid-cols-4">
          {items.map((it, i) => (
            <li key={i} className={cn('group relative overflow-hidden rounded-2xl bg-black/20 ring-1 ring-white/10', i === 0 && 'col-span-2 row-span-2')}>
              <SiteImage src={it.imageUrl} alt={it.title || `Foto ${i + 1} de la galería`} className="aspect-auto size-full rounded-none transition-transform duration-500 group-hover:scale-105" />
              {it.title && <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 to-transparent px-4 pt-10 pb-3 text-sm font-medium text-white">{it.title}</span>}
            </li>
          ))}
        </ul>
      ) : null;
    case 'modalities':
      return (
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it, i) => (
            <li key={i} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-background transition-shadow hover:shadow-[0_18px_40px_-28px_rgb(0_0_0/0.35)]">
              <div className="relative">
                <SiteImage src={it.imageUrl} alt={it.title} className="aspect-16/10 rounded-none" />
                <span className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-full bg-background/90 text-xs font-bold text-foreground">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                {it.tag && <span className="pill self-start bg-brand-soft text-[11px] font-semibold tracking-wide text-brand uppercase">{it.tag}</span>}
                <span className="mt-4 flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand" aria-hidden="true">
                  <MorphIcon icon={iconOf(it.icon)} size={20} />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-foreground">{it.title}</h3>
                {it.text && <p className="mt-1 text-sm leading-6 text-muted-foreground">{it.text}</p>}
                {it.href && (
                  <Link href={it.href} {...linkProps(it.href)} className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-brand hover:underline">
                    Ver detalles <MorphIcon icon={ArrowRight} size={14} />
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      );
    case 'schedule': {
      const wa = whatsappHref(site);
      return (
        <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-3">
            {items.map((it, i) => (
              <div key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface px-5 py-4">
                <span className="flex items-center gap-2 text-xs font-semibold tracking-wider text-brand uppercase">
                  <MorphIcon icon={Clock} size={14} />
                  {it.title}
                </span>
                <span className="text-sm font-semibold text-foreground">{it.value}</span>
              </div>
            ))}
            {mapEmbedUrl && (
              <div className="overflow-hidden rounded-2xl border border-border">
                <iframe title={`Mapa de ${site.name}`} src={mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-72 w-full border-0" />
              </div>
            )}
          </div>
          <aside className="overflow-hidden rounded-2xl bg-brand-solid text-white">
            {section.imageUrl && <SiteImage src={section.imageUrl} alt={`Sede de ${site.name}`} className="aspect-16/10 rounded-none" />}
            <div className="p-6">
              <h3 className="text-lg font-bold">Visítanos o escríbenos</h3>
              <ul className="mt-4 space-y-3 text-sm">
                {site.office.address && (
                  <li className="flex gap-2.5">
                    <MorphIcon icon={MapPin} size={16} className="mt-0.5 shrink-0" />
                    <span>
                      {site.office.address}
                      {site.office.city && ` — ${site.office.city}`}
                    </span>
                  </li>
                )}
                {site.phone && (
                  <li className="flex gap-2.5">
                    <MorphIcon icon={Phone} size={16} className="mt-0.5 shrink-0" />
                    <a href={`tel:${site.phone.replace(/[^\d+]/g, '')}`} className="underline-offset-4 hover:underline">
                      {site.phone}
                    </a>
                  </li>
                )}
                {wa && (
                  <li className="flex gap-2.5">
                    <MorphIcon icon={MessageCircle} size={16} className="mt-0.5 shrink-0" />
                    <a href={wa} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                      WhatsApp directo
                    </a>
                  </li>
                )}
              </ul>
              {section.ctaLabel && section.ctaHref && (
                <Link href={section.ctaHref} {...linkProps(section.ctaHref)} className="mt-6 flex h-11 items-center justify-center rounded-full bg-white/15 text-sm font-semibold text-white transition-colors hover:bg-white/25">
                  {section.ctaLabel}
                </Link>
              )}
            </div>
          </aside>
        </div>
      );
    }
    case 'partners':
      return (
        <ul className="mt-10 flex flex-wrap justify-center gap-x-10 gap-y-8">
          {items.map((it, i) => {
            const content = (
              <>
                <span className="flex size-20 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background text-brand shadow-sm transition-transform group-hover:-translate-y-0.5">
                  {it.imageUrl ? <SiteImage src={it.imageUrl} alt="" className="aspect-auto size-full rounded-none object-contain p-2" /> : <MorphIcon icon={iconOf(it.icon)} size={30} />}
                </span>
                <span className="mt-3 max-w-36 text-center text-sm font-semibold text-foreground">{it.title}</span>
                {it.tag && <span className="mt-0.5 text-xs text-muted-foreground">{it.tag}</span>}
              </>
            );
            return (
              <li key={i}>
                {it.href ? (
                  <a href={it.href} {...linkProps(it.href)} className="group flex flex-col items-center">
                    {content}
                  </a>
                ) : (
                  <div className="group flex flex-col items-center">{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      );
    default:
      return null;
  }
};

// Background of each tone. Dark recolors the shared text classes so every kind reads on it
const TONE_CLASS: Record<AboutSectionProps['tone'], string> = {
  light: 'bg-background',
  alt: 'bg-surface/60',
  dark: cn(
    'bg-[linear-gradient(160deg,color-mix(in_oklab,var(--brand-solid)_70%,#0b1226),#0b1226)] text-white',
    '[&_.text-foreground]:text-white [&_.text-muted-foreground]:text-white/70 [&_.text-brand]:text-amber-300 [&_.about-num]:text-white/10',
    '[&_.border-border]:border-white/15 [&_.bg-surface]:bg-white/5 [&_.bg-background]:bg-white/5',
  ),
};

// One block of /about. The call-to-action band is full width with the brand color; the rest share the heading
export const AboutSection = (props: AboutSectionProps): JSX.Element => {
  const { section, id, index, site, tone } = props;
  if (section.kind === 'cta') {
    return (
      <section id={id} aria-labelledby={`${id}-title`} className="relative scroll-mt-32 overflow-hidden bg-brand-solid text-white">
        {section.imageUrl && (
          <div aria-hidden="true" className="absolute inset-0">
            <SiteImage src={section.imageUrl} alt="" className="aspect-auto size-full rounded-none" />
            <div className="absolute inset-0 bg-[color-mix(in_oklab,var(--brand-solid)_82%,transparent)]" />
          </div>
        )}
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-6 py-12 md:px-8 md:py-16">
          <div>
            <h2 id={`${id}-title`} className="text-2xl font-bold tracking-tight text-balance md:text-3xl">
              {section.title || '¿Listo para empezar?'}
            </h2>
            {section.subtitle && (
              <p className="mt-2 text-white/85 [&_.about-accent]:text-white">
                <Rich text={section.subtitle} />
              </p>
            )}
          </div>
          <div className="[&_.btn-alt]:bg-white/15 [&_.btn-alt]:text-white [&_.btn-brand]:bg-white [&_.btn-brand]:text-foreground [&>div]:mt-0">
            <Ctas section={section} site={site} />
          </div>
        </div>
      </section>
    );
  }
  const center = section.kind === 'modalities' || section.kind === 'partners' || section.kind === 'gallery' || section.kind === 'schedule' || (section.kind === 'advantages' && section.items.length > 0);
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn('scroll-mt-32 py-16 md:py-24', TONE_CLASS[tone])}>
      <div className="mx-auto max-w-6xl px-6 md:px-8">
        <Heading id={id} index={index} section={section} center={center} />
        {bodyOf(props)}
        {section.kind !== 'registry' && section.kind !== 'schedule' && <Ctas section={section} site={site} center={center} />}
      </div>
    </section>
  );
};
