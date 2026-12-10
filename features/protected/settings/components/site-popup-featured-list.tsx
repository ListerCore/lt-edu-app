'use client';

import Link from 'next/link';
import { useState, type JSX } from 'react';
import { CalendarClock, ExternalLink, Plus } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import { coverOf, formatDateTime, kindMeta, NEW_ANNOUNCEMENT_PATH, panelAnnouncementPath } from '@/features/protected/announcements/data/announcements-data';
import type { Announcement } from '@/features/protected/announcements/types';
import { cn } from '@/lib/utils';
import type { SitePopupFeaturedListProps } from '../types';

type PopupStatus = 'live' | 'scheduled';

// Where a public announcement with a validity window stands right now (ended windows are left out)
const statusOf = (a: Announcement, now: number): PopupStatus | null => {
  if (!a.isPublic || !a.featuredFrom || !a.featuredUntil) return null;
  if (Date.parse(a.featuredUntil) <= now) return null;
  return Date.parse(a.featuredFrom) <= now ? 'live' : 'scheduled';
};

// What the home pop-up shows (and will show): the content lives in Comunicados, which stays where it was; this list only
// links there. Loading, error, empty and filled states
export const SitePopupFeaturedList = ({ state }: SitePopupFeaturedListProps): JSX.Element => {
  const [now] = useState(() => Date.now());
  const rows = state.announcements
    .map((a) => ({ a, status: statusOf(a, now) }))
    .filter((r): r is { a: Announcement; status: PopupStatus } => r.status !== null)
    // On air first, then by the start of the window
    .sort((x, y) => Number(x.status === 'scheduled') - Number(y.status === 'scheduled') || (x.a.featuredFrom ?? '').localeCompare(y.a.featuredFrom ?? ''));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Comunicados en la ventana emergente</h3>
          <p className="text-xs text-muted-foreground">El contenido se publica desde Comunicados con «Destacar en la portada» y una vigencia.</p>
        </div>
        {state.canPublish && (
          <Link href={NEW_ANNOUNCEMENT_PATH} className="btn-alt h-8 px-3 text-xs">
            <MorphIcon icon={Plus} size={13} />
            Nuevo comunicado
          </Link>
        )}
      </div>

      {state.isLoading ? (
        <div className="space-y-2" aria-busy="true" aria-label="Cargando comunicados">
          {[0, 1].map((i) => (
            <div key={i} className="h-14 animate-pulse rounded-xl bg-secondary" />
          ))}
        </div>
      ) : state.error ? (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {state.error} El diseño de la ventana se puede editar igual; la vista previa usa ejemplos.
        </p>
      ) : rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-5 text-center text-sm text-muted-foreground">
          No hay comunicados vigentes ni programados: la ventana no aparece en la portada. Usa los ejemplos de la vista previa para ajustar su diseño.
        </p>
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border">
          {rows.map(({ a, status }) => {
            const meta = kindMeta[a.kind];
            return (
              <li key={a.id} className="flex items-center gap-3 px-3 py-2.5">
                <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-lg', meta.className)} aria-hidden="true">
                  <MorphIcon icon={meta.icon} size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{a.title}</p>
                  <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                    <span className={cn('pill', status === 'live' ? 'bg-success/15 text-success' : 'bg-brand-soft text-brand')}>{status === 'live' ? 'En el aire' : 'Programado'}</span>
                    <span className="inline-flex items-center gap-1">
                      <MorphIcon icon={CalendarClock} size={11} />
                      {status === 'live' ? `Hasta el ${formatDateTime(a.featuredUntil ?? '')}` : `Desde el ${formatDateTime(a.featuredFrom ?? '')}`}
                    </span>
                    {!coverOf(a) && <span>Sin imagen: las plantillas con imagen usan el aviso informativo</span>}
                  </p>
                </div>
                <Link href={panelAnnouncementPath(a.slug)} className="btn-alt h-8 shrink-0 px-2.5 text-xs" aria-label={`Editar «${a.title}» en Comunicados`}>
                  <MorphIcon icon={ExternalLink} size={13} />
                  Editar
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
