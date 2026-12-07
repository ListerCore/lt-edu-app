'use client';

import type { JSX } from 'react';
import { ArrowDown, ArrowUp } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import type { InstitutionType } from '@/features/protected/dashboard/types';
import { sectionLabel, SITE_SECTION_KEYS, SITE_STYLES, SITE_VARIANTS } from '@/lib/site-sections';
import type { SiteDesignChoice, SiteSectionKey } from '@/lib/types';
import { cn } from '@/lib/utils';

// Configuración › Sitio web › Diseño del sitio (platform superadmin only): the general style, the order of the blocks
// and the layout of each one. Dirección never sees it; the API keeps the stored design for anyone else
export const SiteDesignEditor = ({ design, type, error, onChange }: { design: SiteDesignChoice; type: InstitutionType; error?: string; onChange: (next: SiteDesignChoice) => void }): JSX.Element => {
  // Moves a block one place up or down in the order of the home page
  const move = (from: number, to: number): void => {
    if (to < 0 || to >= design.order.length) return;
    const order = [...design.order];
    const [key] = order.splice(from, 1);
    order.splice(to, 0, key);
    onChange({ ...design, order });
  };
  const setVariant = (key: SiteSectionKey, variant: string): void => onChange({ ...design, variants: { ...design.variants, [key]: variant } });

  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-foreground">Estilo general</legend>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SITE_STYLES.map(({ key, label, hint }) => (
            <label key={key} className={cn('flex cursor-pointer flex-col gap-1 rounded-xl border p-4 transition-colors', design.style === key ? 'border-brand bg-brand-soft' : 'border-border hover:bg-secondary')}>
              <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <input type="radio" name="site-style" value={key} checked={design.style === key} onChange={(): void => onChange({ ...design, style: key })} className="accent-(--brand)" />
                {label}
              </span>
              <span className="text-xs leading-5 text-muted-foreground">{hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-8 lg:grid-cols-2">
        <fieldset>
          <legend className="mb-3 text-sm font-semibold text-foreground">Orden en la portada</legend>
          <ol className="divide-y divide-border rounded-xl border border-border">
            {design.order.map((key, i) => (
              <li key={key} className="flex items-center gap-3 px-3 py-2">
                <span className="w-5 text-sm text-muted-foreground tabular-nums">{i + 1}.</span>
                <span className="flex-1 text-sm font-medium text-foreground">{sectionLabel(key, type)}{key === 'platform' && design.style !== 'vivid' && <span className="font-normal text-muted-foreground"> (solo en Vistoso)</span>}</span>
                <button type="button" aria-label={`Subir ${sectionLabel(key, type)}`} disabled={i === 0} onClick={(): void => move(i, i - 1)} className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-30">
                  <MorphIcon icon={ArrowUp} size={15} />
                </button>
                <button type="button" aria-label={`Bajar ${sectionLabel(key, type)}`} disabled={i === design.order.length - 1} onClick={(): void => move(i, i + 1)} className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-30">
                  <MorphIcon icon={ArrowDown} size={15} />
                </button>
              </li>
            ))}
          </ol>
          <p className="mt-2 text-xs text-muted-foreground">El llamado final siempre cierra la página.</p>
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-sm font-semibold text-foreground">Diseño de cada sección</legend>
          <div className="divide-y divide-border rounded-xl border border-border">
            {SITE_SECTION_KEYS.filter((key) => SITE_VARIANTS[key].length > 1).map((key) => (
              <div key={key} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                <span className="text-sm font-medium text-foreground">{sectionLabel(key, type)}</span>
                <div role="radiogroup" aria-label={`Diseño de ${sectionLabel(key, type)}`} className="flex gap-1 rounded-lg bg-secondary p-1">
                  {SITE_VARIANTS[key].map(({ key: variant, label }) => (
                    <button key={variant} type="button" role="radio" aria-checked={design.variants[key] === variant} onClick={(): void => setVariant(key, variant)} className={cn('rounded-md px-3 py-1 text-xs font-medium transition-colors', design.variants[key] === variant ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground')}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </fieldset>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
};
