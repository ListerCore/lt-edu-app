'use client';

import { useState, type JSX } from 'react';
import { isFeaturedAt } from '@/features/protected/announcements/data/announcements-data';
import { useGetAnnouncements } from '@/features/protected/announcements/hooks/use-get-announcements';
import type { SitePopupsTabProps } from '../types';
import { SitePopupEditor } from './site-popup-editor';
import { SitePopupFeaturedList } from './site-popup-featured-list';
import { SitePopupPreview } from './site-popup-preview';

// Configuración › Sitio web › Avisos: the look of the home pop-up (controls and live preview side by side) and the
// announcements it shows, which keep being published from Comunicados
export const SitePopupsTab = ({ popup, canEdit, error, primaryColor, displayName, onChange }: SitePopupsTabProps): JSX.Element => {
  const feed = useGetAnnouncements();
  const [now] = useState(() => Date.now());
  const featured = feed.announcements.filter((a) => isFeaturedAt(a, now));

  return (
    <div className="space-y-6">
      <section aria-labelledby="site-popups-title" className="rounded-2xl border border-border bg-background p-5 md:p-6">
        <h2 id="site-popups-title" className="text-base font-semibold text-foreground">
          Ventana emergente de la portada
        </h2>
        <p className="mt-0.5 max-w-2xl text-sm leading-6 text-muted-foreground">Ventana que aparece al entrar al sitio con los comunicados destacados. Elige su plantilla, forma y fondo; la vista previa se actualiza al instante.</p>
        <div className="mt-6 grid gap-8 xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
          <SitePopupEditor popup={popup} canEdit={canEdit} error={error} onChange={onChange} />
          <div className="xl:sticky xl:top-4 xl:self-start">
            {/* Remounted when the real list arrives, so the preview starts on a real announcement */}
            <SitePopupPreview key={featured.map(({ id }) => id).join('|')} popup={popup} featured={featured} primaryColor={primaryColor} displayName={displayName} />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-background p-5 md:p-6">
        <SitePopupFeaturedList state={feed} />
      </section>
    </div>
  );
};
