'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { JSX, ReactNode } from 'react';
import { ArrowRight, CalendarClock, ChevronLeft, ChevronRight, TriangleAlert } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import { formatDateTime, isExternal, kindMeta, NEWS_PATH } from '@/features/protected/announcements/data/announcements-data';
import type { SitePopupBodyProps, SitePopupItem } from '@/features/protected/announcements/types';
import { cn } from '@/lib/utils';

// Cover picture; unoptimized because announcement files are relayed by the site itself (same as before)
const Cover = ({ url, className, sizes, fit = 'cover' }: { url: string; className?: string; sizes: string; fit?: 'cover' | 'contain' }): JSX.Element => (
  <div className={cn('relative bg-surface', className)}>
    <Image src={url} alt="" fill unoptimized sizes={sizes} className={fit === 'contain' ? 'object-contain' : 'object-cover'} />
  </div>
);

// Kind pill and, when it has one, the end of the validity window
const Meta = ({ item, className }: { item: SitePopupItem; className?: string }): JSX.Element => {
  const meta = kindMeta[item.kind];
  return (
    <div className={cn('flex flex-wrap items-center gap-2 text-xs text-muted-foreground', className)}>
      <span className={cn('pill gap-1.5 font-semibold', meta.className)}>
        <MorphIcon icon={meta.icon} size={12} />
        {meta.label}
      </span>
      {item.featuredUntil && (
        <span className="inline-flex items-center gap-1">
          <MorphIcon icon={CalendarClock} size={12} />
          Hasta el {formatDateTime(item.featuredUntil)}
        </span>
      )}
    </div>
  );
};

// A link on the site, an inert look-alike in the settings preview (nothing should navigate away from the form)
const Go = ({ href, preview, onClick, className, children }: { href: string; preview?: boolean; onClick: () => void; className: string; children: ReactNode }): JSX.Element => {
  if (preview) return <span className={className}>{children}</span>;
  if (isExternal(href))
    return (
      <a href={href} target="_blank" rel="noopener" onClick={onClick} className={className}>
        {children}
      </a>
    );
  return (
    <Link href={href} onClick={onClick} className={className}>
      {children}
    </Link>
  );
};

// Carousel dots and arrows (several featured) or the link to every announcement, then Cerrar and the call to action
const Actions = ({ item, index, count, onSelect, onClose, preview, ctaClassName, stacked = false }: Pick<SitePopupBodyProps, 'item' | 'index' | 'count' | 'onSelect' | 'onClose' | 'preview'> & { ctaClassName?: string; stacked?: boolean }): JSX.Element => {
  const many = count > 1;
  const go = (step: number): void => onSelect((index + step + count) % count);
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-3', stacked && 'flex-col-reverse items-stretch sm:flex-row sm:items-center')}>
      {many ? (
        <div className="flex items-center gap-1">
          <button type="button" onClick={(): void => go(-1)} aria-label="Anterior" className="flex size-8 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-brand hover:text-brand">
            <MorphIcon icon={ChevronLeft} size={16} />
          </button>
          <div className="flex items-center gap-1.5 px-2" role="tablist" aria-label="Publicaciones vigentes">
            {Array.from({ length: count }, (_, position): JSX.Element => (
              <button key={position} type="button" role="tab" aria-selected={position === index} aria-label={`Ir a ${position + 1} de ${count}`} onClick={(): void => onSelect(position)} className={cn('h-1.5 rounded-full transition-all', position === index ? 'w-5 bg-brand' : 'w-1.5 bg-border hover:bg-muted-foreground')} />
            ))}
          </div>
          <button type="button" onClick={(): void => go(1)} aria-label="Siguiente" className="flex size-8 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-brand hover:text-brand">
            <MorphIcon icon={ChevronRight} size={16} />
          </button>
        </div>
      ) : (
        <Go href={NEWS_PATH} preview={preview} onClick={onClose} className="text-sm font-medium text-muted-foreground transition-colors hover:text-brand">
          Ver comunicados
        </Go>
      )}
      <div className={cn('flex gap-2', stacked && 'flex-col-reverse sm:flex-row')}>
        <button type="button" onClick={onClose} className="btn-alt">
          Cerrar
        </button>
        <Go href={item.href} preview={preview} onClick={onClose} className={cn('btn-brand', ctaClassName)}>
          {item.ctaLabel}
          <MorphIcon icon={ArrowRight} size={16} />
        </Go>
      </div>
    </div>
  );
};

// Inside of the home pop-up for one announcement, in the layout the platform picked. The original layout ("classic")
// is kept byte for byte so sites that never configured Anuncios look exactly as before
export const SitePopupBody = (props: SitePopupBodyProps): JSX.Element => {
  const { item, layout, index, count, Title, Description } = props;
  const meta = kindMeta[item.kind];
  const carousel = count > 1 ? { 'aria-roledescription': 'diapositiva', 'aria-label': `${index + 1} de ${count}` } : {};
  const actions = <Actions {...props} />;

  // popupLayoutOf already sends picture templates without a cover here
  if (layout === 'info' || ((layout === 'flyer' || layout === 'split' || layout === 'promo') && !item.coverUrl)) {
    return (
      <div key={item.id} className="row-in p-6 sm:p-8" {...carousel}>
        <span className={cn('flex size-12 items-center justify-center rounded-2xl', meta.className)} aria-hidden="true">
          <MorphIcon icon={meta.icon} size={24} />
        </span>
        <Meta item={item} className="mt-5" />
        <Title className="mt-3 text-xl leading-snug font-semibold text-foreground sm:text-2xl">{item.title}</Title>
        <Description className="mt-3 line-clamp-6 text-sm leading-6 whitespace-pre-line text-muted-foreground sm:text-base sm:leading-7">{item.body}</Description>
        <div className="mt-8">{actions}</div>
      </div>
    );
  }

  if (layout === 'flyer' && item.coverUrl) {
    // The picture carries the message (posters, flyers): shown whole, the text stays short
    return (
      <div key={item.id} className="row-in" {...carousel}>
        <Cover url={item.coverUrl} fit="contain" sizes="(min-width: 640px) 576px, 100vw" className="aspect-[4/5] max-h-[62svh] w-full" />
        <div className="p-5 sm:p-6">
          <Title className="text-lg leading-snug font-semibold text-foreground">{item.title}</Title>
          <Description className="mt-1.5 line-clamp-2 text-sm leading-6 whitespace-pre-line text-muted-foreground">{item.body}</Description>
          <div className="mt-5">
            <Actions {...props} ctaClassName="sm:min-w-40 justify-center" />
          </div>
        </div>
      </div>
    );
  }

  if (layout === 'split' && item.coverUrl) {
    // Picture and text side by side from 640 px up; stacked on phones
    return (
      <div key={item.id} className="row-in grid sm:grid-cols-2" {...carousel}>
        <Cover url={item.coverUrl} sizes="(min-width: 640px) 448px, 100vw" className="aspect-video sm:aspect-auto sm:min-h-full" />
        <div className="flex flex-col p-6 sm:p-8">
          <Meta item={item} />
          <Title className="mt-3 text-xl leading-snug font-semibold text-foreground sm:text-2xl">{item.title}</Title>
          <Description className="mt-3 line-clamp-8 text-sm leading-6 whitespace-pre-line text-muted-foreground">{item.body}</Description>
          <div className="mt-auto pt-8">
            <Actions {...props} stacked />
          </div>
        </div>
      </div>
    );
  }

  if (layout === 'urgent') {
    // A warning strip first: something needs the reader's action, so the button is the widest element
    return (
      <div key={item.id} className="row-in" {...carousel}>
        <div className="flex items-center gap-3 border-b border-warning/30 bg-warning/15 px-6 py-4 text-warning sm:px-8">
          <MorphIcon icon={TriangleAlert} size={22} />
          <span className="text-sm font-bold tracking-wide uppercase">Aviso importante</span>
        </div>
        <div className="p-6 sm:p-8">
          <Meta item={item} />
          <Title className="mt-3 text-2xl leading-tight font-bold text-foreground sm:text-3xl">{item.title}</Title>
          <Description className="mt-3 line-clamp-6 text-sm leading-6 whitespace-pre-line text-foreground/80 sm:text-base sm:leading-7">{item.body}</Description>
          <div className="mt-8">
            <Actions {...props} stacked ctaClassName="justify-center sm:min-w-44" />
          </div>
        </div>
      </div>
    );
  }

  if (layout === 'promo' && item.coverUrl) {
    // Event or enrollment campaign: the deadline sits on the picture, where the eye lands first
    return (
      <div key={item.id} className="row-in" {...carousel}>
        <div className="relative">
          <Cover url={item.coverUrl} sizes="(min-width: 640px) 672px, 100vw" className="aspect-video" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" aria-hidden="true" />
          <div className="absolute right-4 bottom-4 left-4 flex flex-wrap items-end justify-between gap-2 text-white">
            <span className="pill bg-white/90 font-semibold text-foreground">{meta.label}</span>
            {item.featuredUntil && (
              <span className="rounded-xl bg-brand px-3 py-1.5 text-sm font-bold shadow-lg">
                <MorphIcon icon={CalendarClock} size={14} className="mr-1.5 inline-block align-[-2px]" />
                Hasta el {formatDateTime(item.featuredUntil)}
              </span>
            )}
          </div>
        </div>
        <div className="p-6 sm:p-8">
          <Title className="text-xl leading-snug font-semibold text-foreground sm:text-2xl">{item.title}</Title>
          <Description className="mt-3 line-clamp-4 text-sm leading-6 whitespace-pre-line text-muted-foreground sm:text-base sm:leading-7">{item.body}</Description>
          <div className="mt-8">{actions}</div>
        </div>
      </div>
    );
  }

  // classic: the original modal (cover 16:9 on top, or a colored band with the kind icon)
  return (
    <div key={item.id} className="row-in" {...carousel}>
      {item.coverUrl ? (
        <Cover url={item.coverUrl} sizes="(min-width: 1024px) 768px, (min-width: 640px) 672px, 100vw" className="aspect-video" />
      ) : (
        <div className={cn('flex h-32 items-center justify-center', meta.className)}>
          <MorphIcon icon={meta.icon} size={40} />
        </div>
      )}
      <div className="p-6 sm:p-8">
        <Meta item={item} />
        <Title className="mt-3 text-xl leading-snug font-semibold text-foreground sm:text-2xl">{item.title}</Title>
        <Description className="mt-3 line-clamp-6 text-sm leading-6 whitespace-pre-line text-muted-foreground sm:text-base sm:leading-7">{item.body}</Description>
        <div className="mt-8">{actions}</div>
      </div>
    </div>
  );
};
