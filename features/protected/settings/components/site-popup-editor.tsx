'use client';

import { useId, type JSX, type ReactNode } from 'react';
import { RotateCcw } from 'lucide';
import { Input } from '@/components/ui/input';
import { MorphIcon } from '@/components/ui/morph-icon';
import { controlClassName } from '@/features/protected/academic/components/academic-ui';
import { isHexColor } from '@/lib/brand';
import { DEFAULT_SITE_POPUP_STYLE, SITE_POPUP_BACKDROP_MODES, SITE_POPUP_BORDER_STYLES, SITE_POPUP_BORDER_WIDTHS, SITE_POPUP_LIMITS, SITE_POPUP_VARIANTS, type SitePopupStyleChoice } from '@/lib/site-popup';
import { cn } from '@/lib/utils';
import type { SitePopupEditorProps } from '../types';
import { RadiusSliderPreview } from './radius-slider-preview';

// Small heading of each group of controls
const Group = ({ title, hint, children }: { title: string; hint?: string; children: ReactNode }): JSX.Element => (
  <fieldset className="space-y-3">
    <legend className="text-sm font-semibold text-foreground">{title}</legend>
    {hint && <p className="-mt-2 text-xs text-muted-foreground">{hint}</p>}
    {children}
  </fieldset>
);

// Row of mutually exclusive options (same look as the presets of the radius slider)
const Segmented = <T extends string>({ label, value, options, disabled, onChange }: { label: string; value: T; options: Array<{ key: T; label: string }>; disabled: boolean; onChange: (next: T) => void }): JSX.Element => (
  <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
    {options.map(({ key, label: text }) => (
      <button
        key={key}
        type="button"
        role="radio"
        aria-checked={value === key}
        disabled={disabled}
        onClick={(): void => onChange(key)}
        className={cn('rounded-md border px-2.5 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60', value === key ? 'border-brand bg-brand-soft text-brand' : 'border-border text-muted-foreground hover:bg-secondary hover:text-foreground')}
      >
        {text}
      </button>
    ))}
  </div>
);

// Range slider with its numeric value, for blur and opacity
const RangeField = ({ label, unit, value, max, disabled, onChange }: { label: string; unit: string; value: number; max: number; disabled: boolean; onChange: (next: number) => void }): JSX.Element => {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-foreground">
          {label}
        </label>
        <span className="rounded bg-secondary px-1.5 py-0.5 text-xs font-semibold text-foreground tabular-nums">
          {value} {unit}
        </span>
      </div>
      <input id={id} type="range" min={0} max={max} step={1} value={value} disabled={disabled} onChange={(e): void => onChange(Number.parseInt(e.target.value, 10) || 0)} className="h-2 w-full cursor-pointer accent-(--brand) disabled:cursor-not-allowed disabled:opacity-60" />
    </div>
  );
};

// Color picker plus its #rrggbb text; empty means the default (theme border or black veil)
const ColorField = ({ label, value, fallback, fallbackLabel, disabled, onChange }: { label: string; value: string; fallback: string; fallbackLabel: string; disabled: boolean; onChange: (next: string) => void }): JSX.Element => {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-semibold text-foreground">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input type="color" aria-label={`${label}: selector`} value={isHexColor(value) ? value : fallback} disabled={disabled} onChange={(e): void => onChange(e.target.value)} className="h-9 w-11 shrink-0 cursor-pointer rounded-md border border-border bg-background p-1 disabled:cursor-not-allowed" />
        <Input id={id} value={value} placeholder={fallbackLabel} maxLength={7} disabled={disabled} onChange={(e): void => onChange(e.target.value.trim().toLowerCase())} className={cn(controlClassName, 'h-9 min-w-0 flex-1')} />
        {value && (
          <button type="button" disabled={disabled} onClick={(): void => onChange('')} className="shrink-0 text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            Predeterminado
          </button>
        )}
      </div>
    </div>
  );
};

// Controls of the home pop-up's look (Anuncios): template, corners, border and backdrop. Every change goes up at once,
// so the live preview beside it redraws on each keystroke or slider move. Until the first change the site keeps the
// original look (popup undefined); "Volver al diseño original" puts it back that way
export const SitePopupEditor = ({ popup, canEdit, error, onChange }: SitePopupEditorProps): JSX.Element => {
  const value = popup ?? DEFAULT_SITE_POPUP_STYLE;
  const disabled = !canEdit;
  const set = (patch: Partial<SitePopupStyleChoice>): void => onChange({ ...value, ...patch });
  const dims = value.backdropMode === 'dim' || value.backdropMode === 'blur_dim';
  const blurs = value.backdropMode === 'blur' || value.backdropMode === 'blur_dim';

  return (
    <div className="space-y-7">
      {!popup && <p className="rounded-xl border border-border bg-surface px-4 py-2.5 text-xs text-muted-foreground">La ventana usa su diseño original. Cualquier cambio aquí lo personaliza; puedes volver al original cuando quieras.</p>}
      {error && (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive">
          {error}
        </p>
      )}

      <Group title="Plantilla" hint="Cómo se ordena el contenido de cada comunicado dentro de la ventana.">
        <div role="radiogroup" aria-label="Plantilla de la ventana" className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {SITE_POPUP_VARIANTS.map(({ key, label, hint }) => {
            const active = popup?.variant === key || (!popup && key === 'auto');
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={disabled}
                onClick={(): void => set({ variant: key })}
                className={cn('rounded-xl border p-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60', active ? 'border-brand bg-brand-soft/60 ring-1 ring-brand/30' : 'border-border hover:bg-surface')}
              >
                <span className="block text-sm font-semibold text-foreground">{label}</span>
                <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">{hint}</span>
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Redondeo">
        <RadiusSliderPreview label="Redondeo de la ventana" description="Independiente del redondeo de las secciones del sitio." valuePx={value.borderRadius} max={SITE_POPUP_LIMITS.radius} previewVariant="section" disabled={disabled} onChangePx={(px): void => set({ borderRadius: px })} />
      </Group>

      <Group title="Borde">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-foreground">Grosor</span>
            <Segmented label="Grosor del borde" value={value.borderWidth} options={SITE_POPUP_BORDER_WIDTHS} disabled={disabled} onChange={(borderWidth): void => set({ borderWidth })} />
          </div>
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-foreground">Estilo</span>
            <Segmented label="Estilo del borde" value={value.borderStyle} options={SITE_POPUP_BORDER_STYLES} disabled={disabled || value.borderWidth === 'none'} onChange={(borderStyle): void => set({ borderStyle })} />
          </div>
          <div className="sm:col-span-2">
            <ColorField label="Color del borde" value={value.borderColor} fallback="#d4d4d8" fallbackLabel="Vacío: el del tema" disabled={disabled || value.borderWidth === 'none'} onChange={(borderColor): void => set({ borderColor })} />
          </div>
        </div>
      </Group>

      <Group title="Fondo detrás de la ventana" hint="Lo que pasa con la página mientras el anuncio está abierto.">
        <div role="radiogroup" aria-label="Fondo detrás de la ventana" className="grid gap-2 sm:grid-cols-2">
          {SITE_POPUP_BACKDROP_MODES.map(({ key, label, hint }) => {
            const active = value.backdropMode === key;
            return (
              <button key={key} type="button" role="radio" aria-checked={active} disabled={disabled} onClick={(): void => set({ backdropMode: key })} className={cn('rounded-xl border p-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60', active ? 'border-brand bg-brand-soft/60 ring-1 ring-brand/30' : 'border-border hover:bg-surface')}>
                <span className="block text-sm font-semibold text-foreground">{label}</span>
                <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">{hint}</span>
              </button>
            );
          })}
        </div>
        <div className="grid gap-4 pt-1 sm:grid-cols-2">
          {blurs && <RangeField label="Intensidad del desenfoque" unit="px" value={value.backdropBlurAmount} max={SITE_POPUP_LIMITS.blur} disabled={disabled} onChange={(backdropBlurAmount): void => set({ backdropBlurAmount })} />}
          {dims && <RangeField label="Opacidad del velo" unit="%" value={value.backdropOpacity} max={SITE_POPUP_LIMITS.opacity} disabled={disabled} onChange={(backdropOpacity): void => set({ backdropOpacity })} />}
          {dims && (
            <div className="sm:col-span-2">
              <ColorField label="Tono del velo" value={value.backdropTintColor} fallback="#000000" fallbackLabel="Vacío: negro (gris al bajar la opacidad)" disabled={disabled} onChange={(backdropTintColor): void => set({ backdropTintColor })} />
              <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Tonos sugeridos">
                {[
                  { hex: '#0f172a', label: 'Gris pizarra' },
                  { hex: '#52525b', label: 'Gris medio' },
                  { hex: '#ffffff', label: 'Blanco' },
                ].map(({ hex, label }) => (
                  <button key={hex} type="button" disabled={disabled} onClick={(): void => set({ backdropTintColor: hex })} className="inline-flex items-center gap-1.5 rounded-md border border-border px-2 py-0.5 text-[11px] font-medium text-muted-foreground hover:bg-secondary hover:text-foreground">
                    <span className="size-3 rounded-sm border border-border" style={{ background: hex }} aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </Group>

      {popup && canEdit && (
        <button type="button" onClick={(): void => onChange(undefined)} className="btn-alt h-8 px-3 text-xs">
          <MorphIcon icon={RotateCcw} size={13} />
          Volver al diseño original
        </button>
      )}
    </div>
  );
};
