'use client';

import Link from 'next/link';
import { useState, type JSX } from 'react';
import { CopyButton } from '@/components/ui/copy-button';
import { Highlighted } from '@/components/ui/highlighted';
import { Input } from '@/components/ui/input';
import { controlClassName } from '@/features/protected/academic/components/academic-ui';
import {
  buildGradientMark,
  GRADIENT_DIRECTION_OPTIONS,
  GRADIENT_PALETTE_OPTIONS,
  GRADIENT_SHAPE_OPTIONS,
  gradientContrast,
  paletteSwatch,
  resolveGradientDefaults,
  type GradientMarkOptions,
  type SiteGradientMarks,
} from '@/lib/gradient-text';
import { cn } from '@/lib/utils';
import { siteSettingsHref } from './site-settings-nav';

// Row of toggle chips for one option; the optional "inherit" chip stands for the site-wide default
export const GradientChips = <K extends string>({
  label,
  options,
  value,
  onPick,
  swatchOf,
  inheritLabel,
  disabled,
}: {
  label: string;
  options: Array<{ key: K; label: string }>;
  value: K | undefined;
  onPick: (key: K | undefined) => void;
  swatchOf?: (key: K) => string;
  inheritLabel?: string;
  disabled?: boolean;
}): JSX.Element => {
  const chip = (key: K | undefined, text: string, swatch?: string): JSX.Element => (
    <button
      key={key ?? 'inherit'}
      type="button"
      role="radio"
      aria-checked={value === key}
      disabled={disabled}
      onClick={(): void => onPick(key)}
      className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors disabled:opacity-60', value === key ? 'border-brand bg-brand/10 font-semibold text-foreground' : 'border-border text-muted-foreground hover:bg-accent')}
    >
      {swatch && <span aria-hidden="true" className="size-3 rounded-full ring-1 ring-black/10" style={{ background: swatch }} />}
      {text}
    </button>
  );
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap items-center gap-1.5">
      <span className="w-20 shrink-0 text-xs font-medium text-muted-foreground">{label}</span>
      {inheritLabel !== undefined && chip(undefined, inheritLabel)}
      {options.map((o) => chip(o.key, o.label, swatchOf?.(o.key)))}
    </div>
  );
};

// WCAG readout of a look: each ratio with its AA verdict, or why the text keeps the paragraph's own contrast
export const ContrastReadout = ({ ratios }: { ratios: Array<{ label: string; ratio: number }> | null }): JSX.Element => (
  <p className="text-xs text-muted-foreground" aria-live="polite">
    {ratios
      ? ratios.map((c) => (
          <span key={c.label} className={cn('mr-3 font-medium', c.ratio >= 4.5 ? 'text-success' : 'text-destructive')}>
            {c.label}: {c.ratio.toFixed(1)}:1 {c.ratio >= 4.5 ? '· AA ✓' : '· bajo AA'}
          </span>
        ))
      : 'La letra conserva el color del párrafo (o los de la marca), así que el contraste es el del texto.'}
  </p>
);

// Builder of one mark (Diseño › Dorados y degradados): each option can follow the site default or be fixed for this
// mark; the preview uses the real renderer inside the caller's scope (draft defaults), and the mark is copied to paste
// in any text field of the site
export const SiteGradientMarkHelper = ({ marks }: { marks: SiteGradientMarks | undefined }): JSX.Element => {
  const [text, setText] = useState('Matrícula abierta');
  const [options, setOptions] = useState<GradientMarkOptions>({});
  const mark = buildGradientMark(text, options);
  const full = { ...resolveGradientDefaults(marks), ...options };

  return (
    <div className="space-y-3 rounded-xl border border-border p-4">
      <div>
        <p className="text-sm font-semibold text-foreground">Crear una marca con su propio estilo</p>
        <p className="text-xs text-muted-foreground">Deja «Global» para que siga lo elegido arriba; cambia una opción solo para esta marca. Copia el resultado y pégalo en cualquier texto.</p>
      </div>
      <Input aria-label="Texto de la marca" value={text} maxLength={60} onChange={(e): void => setText(e.target.value.replace(/\$/g, ''))} className={cn(controlClassName, 'h-9')} />
      <GradientChips label="Color" inheritLabel="Global" options={GRADIENT_PALETTE_OPTIONS} value={options.palette} swatchOf={(k): string => paletteSwatch(k, marks)} onPick={(palette): void => setOptions((o) => ({ ...o, palette }))} />
      <GradientChips label="Forma" inheritLabel="Global" options={GRADIENT_SHAPE_OPTIONS} value={options.shape} onPick={(shape): void => setOptions((o) => ({ ...o, shape }))} />
      <GradientChips label="Dirección" inheritLabel="Global" options={GRADIENT_DIRECTION_OPTIONS} value={options.direction} onPick={(direction): void => setOptions((o) => ({ ...o, direction }))} />
      <div className="grid gap-2 sm:grid-cols-2">
        <p className="rounded-md border border-border bg-background px-3 py-3 text-lg leading-relaxed text-foreground">
          Estudia con nosotros: <Highlighted text={mark} />
        </p>
        <p className="rounded-md bg-[#0b1220] px-3 py-3 text-lg leading-relaxed text-white">
          Estudia con nosotros: <Highlighted text={mark} surface="dark" />
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded-md border border-border bg-background px-2 py-1.5 font-mono text-[11px] text-foreground">{mark}</code>
        <CopyButton value={mark} label="la marca" className="border border-border" />
      </div>
      <ContrastReadout ratios={gradientContrast(full, marks)} />
    </div>
  );
};

// One-line reminder for the text editors (cover, sections, Nosotros): the marks are styled globally, in Diseño
export const GradientMarksHint = ({ className }: { className?: string }): JSX.Element => (
  <p className={cn('text-xs leading-5 text-muted-foreground', className)}>
    Para dorados y degradados escribe <code className="rounded bg-muted px-1">$$texto$$</code>. Su color, forma y dirección se eligen para todo el sitio en{' '}
    <Link href={`${siteSettingsHref('appearance')}#site-gradient-marks`} className="font-medium text-brand underline underline-offset-2">
      Diseño › Dorados y degradados
    </Link>
    .
  </p>
);
