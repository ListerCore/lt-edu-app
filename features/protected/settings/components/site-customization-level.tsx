'use client';

import type { JSX } from 'react';
import { Eye, LayoutTemplate, Sliders, Type } from 'lucide';
import type { IconInput } from 'morphicons/react';
import { MorphIcon } from '@/components/ui/morph-icon';
import { SITE_CUSTOMIZATION_LEVELS } from '@/lib/site-design-tokens';
import type { SiteCustomizationLevel } from '@/lib/types';
import { cn } from '@/lib/utils';

const LEVEL_ICONS: Record<SiteCustomizationLevel, IconInput> = {
  basic: Type,
  intermediate: LayoutTemplate,
  advanced: Sliders,
};

interface SiteCustomizationLevelProps {
  value: SiteCustomizationLevel;
  hiddenCount: number;
  canEdit: boolean;
  onChange: (next: SiteCustomizationLevel) => void;
}

// Segmented level selector at the top of Configuración › Sitio web › Diseño del sitio.
// Switching levels only hides/shows panel controls; saved tokens keep applying on the public site.
export const SiteCustomizationLevelSelector = ({ value, hiddenCount, canEdit, onChange }: SiteCustomizationLevelProps): JSX.Element => {
  const current = SITE_CUSTOMIZATION_LEVELS.find((l) => l.key === value) ?? SITE_CUSTOMIZATION_LEVELS[2];

  return (
    <div className="rounded-2xl border border-border bg-surface/50 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Nivel de personalización del panel</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">{current.hint}</p>
        </div>

        <div role="radiogroup" aria-label="Nivel de personalización" className="inline-flex flex-wrap gap-1 rounded-lg bg-secondary p-1">
          {SITE_CUSTOMIZATION_LEVELS.map((lvl) => {
            const active = value === lvl.key;
            return (
              <button
                key={lvl.key}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={!canEdit}
                onClick={(): void => onChange(lvl.key)}
                className={cn(
                  'inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                  active ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <MorphIcon icon={LEVEL_ICONS[lvl.key]} size={13} />
                <span>{lvl.label}</span>
                <span className="hidden text-[10px] text-muted-foreground sm:inline">({lvl.badge})</span>
              </button>
            );
          })}
        </div>
      </div>

      {hiddenCount > 0 && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-brand/25 bg-brand-soft px-3 py-2 text-xs text-foreground">
          <span>
            {hiddenCount === 1 ? '1 ajuste avanzado sigue aplicándose' : `${hiddenCount} ajustes avanzados siguen aplicándose`} en el sitio público aunque esté oculto en este nivel.
          </span>
          <button
            type="button"
            disabled={!canEdit}
            onClick={(): void => onChange('advanced')}
            className="inline-flex items-center gap-1 rounded-md bg-background px-2.5 py-1 text-xs font-semibold text-brand shadow-xs transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-60"
          >
            <MorphIcon icon={Eye} size={13} />
            Mostrar
          </button>
        </div>
      )}
    </div>
  );
};
