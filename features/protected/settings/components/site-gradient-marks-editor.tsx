'use client';

import { useId, type JSX } from 'react';
import { RotateCcw } from 'lucide';
import { Highlighted } from '@/components/ui/highlighted';
import { Input } from '@/components/ui/input';
import { MorphIcon } from '@/components/ui/morph-icon';
import { controlClassName } from '@/features/protected/academic/components/academic-ui';
import {
  GRADIENT_DIRECTION_OPTIONS,
  GRADIENT_PALETTE_OPTIONS,
  GRADIENT_SHAPE_OPTIONS,
  gradientContrast,
  gradientMarksCss,
  isGradientHex,
  paletteSwatch,
  resolveGradientDefaults,
  type GradientDirection,
  type GradientPalette,
  type GradientShape,
  type SiteGradientMarks,
} from '@/lib/gradient-text';
import { cn } from '@/lib/utils';
import { ContrastReadout, GradientChips, SiteGradientMarkHelper } from './site-gradient-mark-helper';

interface SiteGradientMarksEditorProps {
  marks: SiteGradientMarks | undefined;
  canEdit: boolean;
  error?: string;
  // undefined goes back to the original gold letters
  onChange: (next: SiteGradientMarks | undefined) => void;
}

const EMPTY: SiteGradientMarks = { palette: '', shape: '', direction: '', customFrom: '', customVia: '', customTo: '' };
type ColorKey = 'customFrom' | 'customVia' | 'customTo';

// Diseño › Dorados y degradados: the site-wide look of every $$mark$$ (color, shape, direction and the institution's own
// gradient), with a gallery that renders the draft through the same stylesheet as the public site, a contrast check
// and the builder of marks with their own options
export const SiteGradientMarksEditor = ({ marks, canEdit, error, onChange }: SiteGradientMarksEditorProps): JSX.Element => {
  const scopeId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const scope = `[data-gm-scope="${scopeId}"]`;
  const value = marks ?? EMPTY;
  const defaults = resolveGradientDefaults(value);
  const set = (patch: Partial<SiteGradientMarks>): void => onChange({ ...value, ...patch });

  // Picker + #rrggbb text of a stop of the own gradient
  const colorField = (key: ColorKey, label: string, fallback: string, optional = false): JSX.Element => (
    <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs font-medium text-muted-foreground">
      {label}
      {optional && <span className="font-normal">(opcional)</span>}
      <span className="flex items-center gap-2">
        <input type="color" aria-label={`${label}: selector`} value={isGradientHex(value[key]) ? value[key] : fallback} disabled={!canEdit} onChange={(e): void => set({ [key]: e.target.value })} className="h-9 w-11 shrink-0 cursor-pointer rounded-md border border-border bg-background p-1 disabled:cursor-not-allowed" />
        <Input aria-label={label} value={value[key]} placeholder={optional ? 'Vacío: sin color medio' : '#rrggbb'} maxLength={7} disabled={!canEdit} onChange={(e): void => set({ [key]: e.target.value.trim() })} className={cn(controlClassName, 'h-9')} />
      </span>
    </label>
  );

  return (
    // The draft stylesheet is scoped to this block, so the gallery shows the unsaved choice and the rest of the panel
    // keeps the saved one
    <div data-gm-scope={scopeId} className="space-y-5">
      <style dangerouslySetInnerHTML={{ __html: gradientMarksCss(value, scope) }} />

      <p className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs leading-5 text-muted-foreground">
        Escribe <code className="rounded bg-background px-1">$$texto$$</code> en cualquier campo del sitio (portada, secciones, tarjetas, preguntas, Nosotros, barra de avisos) y se pinta con el estilo de aquí. Una marca puede pedir otro:{' '}
        <code className="rounded bg-background px-1">$$caja aurora desc: texto$$</code>. Lo de antes de los dos puntos es opcional y va en cualquier orden.
      </p>

      <fieldset disabled={!canEdit} className="space-y-3">
        <legend className="mb-2 text-sm font-semibold text-foreground">Estilo global de las marcas $$</legend>
        <GradientChips label="Color" options={GRADIENT_PALETTE_OPTIONS} value={defaults.palette} swatchOf={(k): string => paletteSwatch(k, value)} onPick={(p): void => set({ palette: (p ?? '') as GradientPalette | '' })} />
        {(value.palette === 'propio' || value.customFrom || value.customTo) && (
          <div className="ml-0 space-y-2 rounded-lg border border-dashed border-border p-3 sm:ml-[5.4rem]">
            <p className="text-xs text-muted-foreground">Degradado propio de la institución (escríbelo en una marca como «propio»). Si un color no se lee sobre el fondo, sus letras se oscurecen o aclaran solas hasta llegar a AA, sin cambiar el tono.</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              {colorField('customFrom', 'Color inicial', '#d4af37')}
              {colorField('customVia', 'Color medio', '#f5d77a', true)}
              {colorField('customTo', 'Color final', '#8a6514')}
            </div>
          </div>
        )}
        <GradientChips label="Forma" options={GRADIENT_SHAPE_OPTIONS} value={defaults.shape} onPick={(s): void => set({ shape: (s ?? '') as GradientShape | '' })} />
        <GradientChips label="Dirección" options={GRADIENT_DIRECTION_OPTIONS} value={defaults.direction} onPick={(d): void => set({ direction: (d ?? '') as GradientDirection | '' })} />
        <ContrastReadout ratios={gradientContrast(defaults, value)} />
        {error && <p className="text-sm text-destructive">{error}</p>}
      </fieldset>

      {/* Gallery: the global look in a title and a paragraph, then every shape with the global color and direction */}
      <div className="grid gap-2 lg:grid-cols-2">
        {(['light', 'dark'] as const).map((tone) => (
          <div key={tone} className={cn('space-y-3 rounded-xl px-4 py-4', tone === 'light' ? 'border border-border bg-background text-foreground' : 'bg-[#0b1220] text-white')}>
            <p className="text-[11px] font-semibold tracking-wide uppercase opacity-60">{tone === 'light' ? 'Fondo claro' : 'Fondo oscuro o banda de marca'}</p>
            <p className="text-2xl leading-tight font-bold">
              <Highlighted text="Termina tu $$secundaria$$ desde casa" surface={tone === 'dark' ? 'dark' : 'auto'} />
            </p>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
              {GRADIENT_SHAPE_OPTIONS.map((s) => (
                <span key={s.key}>
                  <Highlighted text={`$$${s.key}: ${s.label}$$`} surface={tone === 'dark' ? 'dark' : 'auto'} />
                </span>
              ))}
            </p>
          </div>
        ))}
      </div>

      <SiteGradientMarkHelper marks={value} />

      {canEdit && marks && (
        <button type="button" onClick={(): void => onChange(undefined)} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
          <MorphIcon icon={RotateCcw} size={12} />
          Volver al dorado original
        </button>
      )}
    </div>
  );
};
