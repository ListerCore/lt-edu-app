'use client';

import type { JSX } from 'react';
import { ArrowDown, ArrowUp, Smartphone } from 'lucide';
import { SiteBackdropVisual } from '@/components/layout/site-background';
import { MorphIcon } from '@/components/ui/morph-icon';
import type { InstitutionType } from '@/features/protected/dashboard/types';
import {
  parseSectionRadiusPx,
  sectionLabel,
  SITE_BACKGROUND_STYLES,
  SITE_HERO_VARIANTS,
  SITE_SECTION_KEYS,
  SITE_STYLES,
  SITE_VARIANTS,
} from '@/lib/site-sections';
import type { SiteBackgroundStyle, SiteDesignChoice, SiteHeroVariant, SiteSectionKey, SiteStyle } from '@/lib/types';
import { cn } from '@/lib/utils';
import { RadiusSliderPreview } from './radius-slider-preview';
import { ComingSoonBadge } from './site-future-architecture';

// Decorative preview bars so superadmins can distinguish each style's geometry at a glance
const STYLE_PREVIEW: Record<SiteStyle, JSX.Element> = {
  modern: (
    <span aria-hidden="true" className="mt-2 flex items-center gap-1.5">
      <span className="h-2.5 w-8 rounded-full bg-brand/80" />
      <span className="h-2.5 w-12 rounded-full border border-border bg-surface" />
    </span>
  ),
  institutional: (
    <span aria-hidden="true" className="mt-2 flex items-center gap-1.5">
      <span className="h-2.5 w-8 rounded-xs bg-brand" />
      <span className="h-2.5 w-12 rounded-xs border border-border bg-background" />
    </span>
  ),
  minimal: (
    <span aria-hidden="true" className="mt-2 flex items-center gap-1.5">
      <span className="h-2.5 w-8 rounded-md bg-brand-soft" />
      <span className="h-2.5 w-12 rounded-md border border-dashed border-border" />
    </span>
  ),
  vivid: (
    <span aria-hidden="true" className="mt-2 flex items-center gap-1.5">
      <span className="h-2.5 w-8 rounded-full bg-linear-to-r from-brand to-brand-vivid" />
      <span className="h-2.5 w-12 rounded-full bg-brand-soft" />
    </span>
  ),
};

// Decorative thumbnails of each cover layout
const HERO_PREVIEW: Record<SiteHeroVariant, JSX.Element> = {
  cover: (
    <span aria-hidden="true" className="mt-2 flex h-12 w-full items-end overflow-hidden rounded-md bg-linear-to-tr from-brand-soft to-brand/40 p-1.5">
      <span className="flex flex-col gap-1">
        <span className="h-1.5 w-14 rounded-full bg-foreground/60" />
        <span className="h-1.5 w-9 rounded-full bg-foreground/35" />
      </span>
    </span>
  ),
  split_showcase: (
    <span aria-hidden="true" className="mt-2 grid h-12 w-full grid-cols-2 gap-1.5 overflow-hidden rounded-md border border-border bg-background p-1.5">
      <span className="flex flex-col justify-center gap-1">
        <span className="h-1.5 w-full rounded-full bg-foreground/60" />
        <span className="h-1.5 w-2/3 rounded-full bg-foreground/35" />
        <span className="h-2 w-1/2 rounded-full bg-brand" />
      </span>
      <span className="rounded-sm bg-linear-to-tr from-brand/50 to-brand-soft" />
    </span>
  ),
};

// Style, public page background selector, and numeric+slider section border rounding with live preview
export const SiteStyleAndBackgroundEditor = ({
  design,
  canEdit = true,
  error,
  onChange,
}: {
  design: SiteDesignChoice;
  canEdit?: boolean;
  error?: string;
  onChange: (next: SiteDesignChoice) => void;
}): JSX.Element => {
  const activeBackground = (design.variants.background as SiteBackgroundStyle | undefined) ?? 'grid';
  const radiusPx = parseSectionRadiusPx(design.sectionRadius, design.style);
  const isAutoRadius = !design.sectionRadius;

  return (
    <div className="space-y-6">
      <fieldset disabled={!canEdit}>
        <legend className="text-sm font-semibold text-foreground">Estilo general</legend>
        <p className="mt-0.5 mb-3 text-xs text-muted-foreground">Define la geometría de tarjetas, sombras y aplicación del color institucional.</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SITE_STYLES.map(({ key, label, hint }) => (
            <label
              key={key}
              className={cn(
                'flex cursor-pointer flex-col gap-1 rounded-xl border p-4 transition-colors',
                design.style === key ? 'border-brand bg-brand-soft' : 'border-border hover:bg-secondary',
                !canEdit && 'cursor-not-allowed opacity-70',
              )}
            >
              <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <input
                  type="radio"
                  name="site-style"
                  value={key}
                  checked={design.style === key}
                  disabled={!canEdit}
                  onChange={(): void => onChange({ ...design, style: key })}
                  className="accent-(--brand)"
                />
                {label}
              </span>
              <span className="text-xs leading-5 text-muted-foreground">{hint}</span>
              {STYLE_PREVIEW[key]}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset disabled={!canEdit} className="border-t border-border pt-5">
        <legend className="text-sm font-semibold text-foreground">Fondo de portada y página pública</legend>
        <p className="mt-0.5 mb-3 text-xs text-muted-foreground">Elige entre la cuadrícula actual, un fondo limpio sin tramas o uno de los fondos genéricos.</p>
        <div role="radiogroup" aria-label="Fondo de página pública" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {SITE_BACKGROUND_STYLES.map(({ key, label, hint }) => {
            const selected = activeBackground === key;
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={!canEdit}
                onClick={(): void => onChange({ ...design, variants: { ...design.variants, background: key } })}
                className={cn(
                  'flex flex-col items-start gap-2 rounded-xl border p-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                  selected ? 'border-brand bg-brand-soft' : 'border-border bg-background hover:bg-secondary',
                )}
              >
                <div className="relative h-12 w-full overflow-hidden rounded-lg border border-border bg-background">
                  <SiteBackdropVisual variant={key} mode="preview" />
                  {key === 'none' && <span className="flex size-full items-center justify-center text-[10px] text-muted-foreground">Liso</span>}
                </div>
                <div>
                  <span className="block text-xs font-semibold text-foreground">{label}</span>
                  <span className="mt-0.5 block text-[11px] leading-4 text-muted-foreground">{hint}</span>
                </div>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="border-t border-border pt-5">
        <RadiusSliderPreview
          label="Redondeo de secciones y tarjetas"
          description="Ajusta la curvatura en píxeles de las tarjetas y bloques viendo el cambio en tiempo real."
          valuePx={radiusPx}
          max={40}
          isAuto={isAutoRadius}
          previewVariant="section"
          disabled={!canEdit}
          onResetAuto={(): void => onChange({ ...design, sectionRadius: '' })}
          onChangePx={(px): void => onChange({ ...design, sectionRadius: `${px}px` })}
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
};

// Hero composition picker (Full cover vs Split showcase) with its active configuration body directly inside
export const SiteHeroTypeEditor = ({
  design,
  canEdit = true,
  coverHeroSlot,
  splitShowcaseSlot,
  onChange,
}: {
  design: SiteDesignChoice;
  canEdit?: boolean;
  coverHeroSlot?: JSX.Element | null;
  splitShowcaseSlot?: JSX.Element | null;
  onChange: (next: SiteDesignChoice) => void;
}): JSX.Element => (
  <fieldset disabled={!canEdit}>
    <legend className="text-sm font-semibold text-foreground">Tipo de portada (Hero)</legend>
    <p className="mt-0.5 mb-3 text-xs text-muted-foreground">Elige la composición de la primera pantalla y configura aquí sus textos, destacados, botones y multimedia.</p>
    {/* The vivid style draws its own cover (institution-hero-vivid): the type picked here only applies to the other styles */}
    {design.style === 'vivid' && (
      <p role="note" className="mb-3 rounded-xl border border-brand/30 bg-brand-soft px-4 py-3 text-xs leading-5 text-foreground">
        Con el estilo <strong>Vistoso</strong> la portada es la propia del estilo: usa la foto o el video de portada, la etiqueta, el título, el subtítulo y los destacados de abajo. El tipo que elijas aquí se aplica cuando vuelvas a otro estilo.
      </p>
    )}
    <div role="radiogroup" aria-label="Tipo de portada" className="grid gap-3 sm:grid-cols-2">
      {SITE_HERO_VARIANTS.map(({ key, label, hint }) => (
        <label
          key={key}
          className={cn(
            'flex cursor-pointer flex-col gap-1 rounded-xl border p-4 transition-colors',
            design.variants.hero === key ? 'border-brand bg-brand-soft' : 'border-border hover:bg-secondary',
            !canEdit && 'cursor-not-allowed opacity-70',
          )}
        >
          <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <input
              type="radio"
              name="site-hero-variant"
              value={key}
              checked={design.variants.hero === key}
              disabled={!canEdit}
              onChange={(): void => onChange({ ...design, variants: { ...design.variants, hero: key } })}
              className="accent-(--brand)"
            />
            {label}
            {key === SITE_HERO_VARIANTS[0].key && <span className="pill bg-secondary text-muted-foreground">Por defecto</span>}
          </span>
          <span className="text-xs leading-5 text-muted-foreground">{hint}</span>
          {HERO_PREVIEW[key]}
        </label>
      ))}
    </div>
    {design.variants.hero === 'split_showcase' && design.style !== 'vivid' ? splitShowcaseSlot : coverHeroSlot}
  </fieldset>
);

// Ordering & layout variants of the sections under the Hero (used right above SiteSectionsEditor in Diseño del sitio)
export const SiteSectionsLayoutBar = ({
  design,
  type,
  canEdit = true,
  error,
  onChange,
}: {
  design: SiteDesignChoice;
  type: InstitutionType;
  canEdit?: boolean;
  error?: string;
  onChange: (next: SiteDesignChoice) => void;
}): JSX.Element => {
  const move = (from: number, to: number): void => {
    if (to < 0 || to >= design.order.length) return;
    const order = [...design.order];
    const [item] = order.splice(from, 1);
    order.splice(to, 0, item);
    onChange({ ...design, order });
  };
  const setVariant = (key: SiteSectionKey, variant: string): void =>
    onChange({ ...design, variants: { ...design.variants, [key]: variant } });

  return (
    <div className="space-y-6 border-b border-border pb-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <fieldset disabled={!canEdit} className="space-y-3">
          <div>
            <legend className="text-sm font-semibold text-foreground">Orden en la portada</legend>
            <p className="mt-0.5 text-xs text-muted-foreground">Orden vertical de los bloques publicados debajo de la portada.</p>
          </div>
          <ol className="divide-y divide-border rounded-xl border border-border bg-background">
            {design.order.map((key, i) => (
              <li key={key} className="flex items-center gap-3 px-3 py-2">
                <span className="w-5 text-sm text-muted-foreground tabular-nums">{i + 1}.</span>
                <span className="flex-1 text-sm font-medium text-foreground">{sectionLabel(key, type)}{key === 'platform' && design.style !== 'vivid' && <span className="font-normal text-muted-foreground"> (solo en Vistoso)</span>}</span>
                <button type="button" aria-label={`Subir ${sectionLabel(key, type)}`} disabled={!canEdit || i === 0} onClick={(): void => move(i, i - 1)} className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-30">
                  <MorphIcon icon={ArrowUp} size={15} />
                </button>
                <button type="button" aria-label={`Bajar ${sectionLabel(key, type)}`} disabled={!canEdit || i === design.order.length - 1} onClick={(): void => move(i, i + 1)} className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-30">
                  <MorphIcon icon={ArrowDown} size={15} />
                </button>
              </li>
            ))}
            <li className="flex items-center justify-between gap-3 bg-surface/60 px-3 py-2">
              <span className="flex items-center gap-3">
                <span className="w-5 text-sm text-muted-foreground tabular-nums">{design.order.length + 1}.</span>
                <span className="text-sm font-medium text-muted-foreground">{sectionLabel('cta', type)}</span>
              </span>
              <span className="text-xs text-muted-foreground">Siempre al final</span>
            </li>
          </ol>
        </fieldset>

        <fieldset disabled={!canEdit} className="space-y-3">
          <div>
            <legend className="text-sm font-semibold text-foreground">Diseño visual de cada sección</legend>
            <p className="mt-0.5 text-xs text-muted-foreground">Cómo se dibuja cada bloque de la portada.</p>
          </div>
          <div className="divide-y divide-border rounded-xl border border-border bg-background">
            {SITE_SECTION_KEYS.filter((key) => SITE_VARIANTS[key].length > 1).map((key) => (
              <div key={key} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                <span className="text-sm font-medium text-foreground">{sectionLabel(key, type)}</span>
                <div role="radiogroup" aria-label={`Diseño de ${sectionLabel(key, type)}`} className="flex gap-1 rounded-lg bg-secondary p-1">
                  {SITE_VARIANTS[key].map(({ key: variant, label }) => (
                    <button
                      key={variant}
                      type="button"
                      role="radio"
                      aria-checked={design.variants[key] === variant}
                      disabled={!canEdit}
                      onClick={(): void => setVariant(key, variant)}
                      className={cn(
                        'rounded-md px-3 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                        design.variants[key] === variant ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="flex w-full cursor-not-allowed items-center justify-between gap-2 rounded-xl border border-dashed border-border bg-surface/60 px-3.5 py-2.5 text-xs font-medium text-muted-foreground opacity-65"
          >
            <span className="flex items-center gap-2">
              <MorphIcon icon={Smartphone} size={14} />
              Ajustes responsive y catálogo extendido
            </span>
            <ComingSoonBadge />
          </button>
        </fieldset>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
};

// Combined view kept for callers that render the whole design editor together
export const SiteDesignEditor = ({
  design,
  type,
  canEdit = true,
  error,
  coverHeroSlot,
  splitShowcaseSlot,
  onChange,
}: {
  design: SiteDesignChoice;
  type: InstitutionType;
  canEdit?: boolean;
  error?: string;
  coverHeroSlot?: JSX.Element | null;
  splitShowcaseSlot?: JSX.Element | null;
  onChange: (next: SiteDesignChoice) => void;
}): JSX.Element => (
  <div className="space-y-8">
    <SiteStyleAndBackgroundEditor design={design} canEdit={canEdit} error={error} onChange={onChange} />
    <SiteHeroTypeEditor design={design} canEdit={canEdit} coverHeroSlot={coverHeroSlot} splitShowcaseSlot={splitShowcaseSlot} onChange={onChange} />
    <SiteSectionsLayoutBar design={design} type={type} canEdit={canEdit} onChange={onChange} />
  </div>
);
