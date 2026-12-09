'use client';

import { useId, type JSX } from 'react';
import { Play } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import { cn } from '@/lib/utils';

interface RadiusSliderPreviewProps {
  label: string;
  description?: string;
  valuePx: number;
  max: number;
  isAuto?: boolean;
  previewVariant: 'section' | 'media';
  disabled?: boolean;
  onChangePx: (px: number) => void;
  onResetAuto?: () => void;
}

const PRESETS = [0, 8, 16, 24, 32] as const;

// Interactive numeric + range slider for border radius paired with a live morphing preview card/frame
export const RadiusSliderPreview = ({
  label,
  description,
  valuePx,
  max,
  isAuto = false,
  previewVariant,
  disabled = false,
  onChangePx,
  onResetAuto,
}: RadiusSliderPreviewProps): JSX.Element => {
  const uid = useId();
  const clamped = Math.min(max, Math.max(0, Math.round(valuePx)));
  const innerRadius = Math.round(clamped * 0.68);

  return (
    <div className="grid gap-4 rounded-xl border border-border bg-background p-4 sm:grid-cols-[minmax(0,1fr)_13.5rem] sm:items-center">
      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <label htmlFor={`${uid}-range`} className="block text-xs font-semibold text-foreground">
              {label}
            </label>
            {description && <p className="mt-0.5 text-[11px] text-muted-foreground">{description}</p>}
          </div>
          <div className="flex items-center gap-1.5">
            <input
              id={`${uid}-number`}
              type="number"
              min={0}
              max={max}
              step={1}
              disabled={disabled}
              aria-label={`${label} en píxeles`}
              value={clamped}
              onChange={(e): void => {
                const n = Number.parseInt(e.target.value, 10);
                onChangePx(Number.isFinite(n) ? Math.min(max, Math.max(0, n)) : 0);
              }}
              className="h-8 w-16 rounded-md border border-input bg-background px-2 text-center text-xs font-semibold text-foreground tabular-nums focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-60"
            />
            <span className="text-xs font-medium text-muted-foreground">px</span>
          </div>
        </div>

        <input
          id={`${uid}-range`}
          type="range"
          min={0}
          max={max}
          step={1}
          disabled={disabled}
          value={clamped}
          onChange={(e): void => onChangePx(Number.parseInt(e.target.value, 10) || 0)}
          className="h-2 w-full cursor-pointer accent-(--brand) disabled:cursor-not-allowed disabled:opacity-60"
        />

        <div className="flex flex-wrap items-center gap-1.5">
          {onResetAuto && (
            <button
              type="button"
              disabled={disabled}
              onClick={onResetAuto}
              className={cn(
                'rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors',
                isAuto ? 'border-brand bg-brand-soft text-brand' : 'border-border text-muted-foreground hover:bg-secondary hover:text-foreground',
              )}
            >
              Según estilo
            </button>
          )}
          {PRESETS.filter((p) => p <= max).map((preset) => {
            const active = !isAuto && clamped === preset;
            return (
              <button
                key={preset}
                type="button"
                disabled={disabled}
                onClick={(): void => onChangePx(preset)}
                className={cn(
                  'rounded-md border px-2 py-0.5 text-[11px] font-medium tabular-nums transition-colors',
                  active ? 'border-brand bg-brand-soft text-brand' : 'border-border text-muted-foreground hover:bg-secondary hover:text-foreground',
                )}
              >
                {preset} px
              </button>
            );
          })}
        </div>
      </div>

      {/* Live morphing curvature preview */}
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-surface/60 p-3">
        <div className="flex w-full items-center justify-between text-[10px] font-medium text-muted-foreground">
          <span>Vista previa</span>
          <span className="rounded bg-background px-1.5 py-0.5 font-semibold text-foreground tabular-nums">{isAuto ? `Auto (${clamped} px)` : `${clamped} px`}</span>
        </div>

        {previewVariant === 'media' ? (
          <div
            style={{ borderRadius: `${clamped}px` }}
            className="relative flex aspect-video w-full items-center justify-center overflow-hidden border border-brand/30 shadow-sm transition-[border-radius] duration-150 [background:var(--hero-name)]"
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-black/55 text-white ring-1 ring-white/40">
              <MorphIcon icon={Play} size={13} />
            </span>
            <span className="absolute right-2 bottom-1.5 rounded-full bg-black/55 px-1.5 py-0.5 text-[9px] font-semibold text-white">Marco</span>
          </div>
        ) : (
          <div
            style={{ borderRadius: `${clamped}px` }}
            className="w-full space-y-2 border border-brand/35 bg-background p-3 shadow-sm transition-[border-radius] duration-150"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                style={{ borderRadius: `${innerRadius}px` }}
                className="inline-flex h-5 items-center bg-brand-soft px-2 text-[9px] font-semibold text-brand transition-[border-radius] duration-150"
              >
                Tarjeta
              </span>
              <span className="size-2 rounded-full bg-brand" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <div className="h-2 w-4/5 rounded-full bg-foreground/15" />
              <div className="h-2 w-3/5 rounded-full bg-foreground/10" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
