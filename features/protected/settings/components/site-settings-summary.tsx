'use client';

import type { JSX } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, CircleAlert, CircleDashed, PencilLine } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import { cn } from '@/lib/utils';
import { SITE_SETTINGS_SECTIONS, siteSettingsHref, siteSectionLabel } from './site-settings-nav';
import type { SiteSectionStatus, SiteSettingsSummaryProps } from '../types';

// Short badge text and color per status; optional sections without news read «Opcional»
const BADGES: Record<SiteSectionStatus, { label: string; className: string; icon: typeof Check }> = {
  complete: { label: 'Completo', className: 'bg-success/10 text-success', icon: Check },
  dirty: { label: 'Sin guardar', className: 'bg-amber-500/10 text-amber-700 dark:text-amber-300', icon: PencilLine },
  error: { label: 'Por corregir', className: 'bg-destructive/10 text-destructive', icon: CircleAlert },
  none: { label: 'Falta completar', className: 'bg-secondary text-muted-foreground', icon: CircleDashed },
};

// Landing page of Configuración › Sitio web: how far the site is, and per section what is still missing, with a
// link straight to it. Only essentials count; notices and the look are optional and only show where they stand
export const SiteSettingsSummary = ({ rows, onSelect }: SiteSettingsSummaryProps): JSX.Element => {
  const required = rows.filter((r) => !r.optional);
  const done = required.filter((r) => r.missing.length === 0).length;
  const percent = required.length ? Math.round((done / required.length) * 100) : 100;
  return (
    <div className="space-y-6">
      <section aria-labelledby="site-summary-title" className="rounded-2xl border border-border bg-background p-5 md:p-6">
        <h2 id="site-summary-title" className="text-base font-semibold text-foreground">
          {done === required.length ? 'Lo esencial del sitio está listo' : `Lo esencial: ${done} de ${required.length} secciones listas`}
        </h2>
        <p className="mt-0.5 max-w-2xl text-sm leading-6 text-muted-foreground">
          {done === required.length ? 'Puedes seguir afinando los textos, los avisos o la apariencia cuando quieras.' : 'Completa lo que falta para que estudiantes, familias y visitantes encuentren lo que buscan.'}
        </p>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label="Avance de lo esencial">
          <div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${percent}%` }} />
        </div>
      </section>

      <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-background">
        {rows.map((row) => {
          const item = SITE_SETTINGS_SECTIONS.find((s) => s.key === row.section);
          // An optional section with nothing pending reads «Opcional» instead of «Falta completar»
          const badge = row.optional && row.status !== 'dirty' && row.status !== 'error' ? { label: 'Opcional', className: 'bg-secondary text-muted-foreground', icon: CircleDashed } : BADGES[row.status];
          return (
            <li key={row.section}>
              <Link href={siteSettingsHref(row.section)} scroll={false} onClick={(): void => onSelect(row.section)} className="group flex items-start gap-3 px-5 py-4 transition-colors hover:bg-secondary/60 focus-visible:bg-secondary/60 focus-visible:outline-none">
                {item && (
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand" aria-hidden="true">
                    <MorphIcon icon={item.icon} size={15} />
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">{siteSectionLabel(row.section)}</span>
                    <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium', badge.className)}>
                      <MorphIcon icon={badge.icon} size={11} />
                      {badge.label}
                    </span>
                  </span>
                  {row.missing.length > 0 && <span className="mt-1 block text-xs leading-5 text-muted-foreground">Falta: {row.missing.join(', ')}.</span>}
                  {row.note && <span className="mt-1 block text-xs leading-5 text-muted-foreground">{row.note}</span>}
                </span>
                <span className="mt-1.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true">
                  <MorphIcon icon={ArrowRight} size={14} />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
