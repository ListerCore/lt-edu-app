'use client';

import type { JSX } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, LogIn, RotateCcw } from 'lucide';
import { Input } from '@/components/ui/input';
import { MorphIcon } from '@/components/ui/morph-icon';
import { controlClassName } from '@/features/protected/academic/components/academic-ui';
import { isHexColor, readableTextOn } from '@/lib/brand';
import { DEFAULT_SITE_HEADER, SITE_HEADER_NAV_LABELS, type SiteHeaderNavKey, type SiteHeaderStyle } from '@/lib/site-about';
import { cn } from '@/lib/utils';
import { IconButton, move } from './site-sections-editor';

interface SiteHeaderEditorProps {
  // undefined while never configured: the header keeps its original order and colors
  header: SiteHeaderStyle | undefined;
  primaryColor: string;
  canEdit: boolean;
  error?: string;
  onChange: (next: SiteHeaderStyle | undefined) => void;
}

type ColorKey = 'buttonBg' | 'buttonText' | 'secondaryBg' | 'secondaryText';

// Configuración › Sitio web › Diseño: order and visibility of the header menu, and the colors of the site buttons
// (main: Ingresar, Matricularme…; secondary: WhatsApp, Ver más…). A link that has nothing to show never appears
export const SiteHeaderEditor = ({ header, primaryColor, canEdit, error, onChange }: SiteHeaderEditorProps): JSX.Element => {
  const value = header ?? DEFAULT_SITE_HEADER;
  const set = (patch: Partial<SiteHeaderStyle>): void => onChange({ ...value, ...patch });
  const toggle = (key: SiteHeaderNavKey): void => set({ navHidden: value.navHidden.includes(key) ? value.navHidden.filter((k) => k !== key) : [...value.navHidden, key] });

  const colorField = (key: ColorKey, label: string, fallback: string): JSX.Element => (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`header-${key}`} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input type="color" aria-label={`${label}: selector`} value={isHexColor(value[key]) ? value[key] : fallback} disabled={!canEdit} onChange={(e): void => set({ [key]: e.target.value })} className="h-9 w-11 shrink-0 cursor-pointer rounded-md border border-border bg-background p-1 disabled:cursor-not-allowed" />
        <Input id={`header-${key}`} value={value[key]} placeholder="Vacío: color de la marca" maxLength={7} disabled={!canEdit} onChange={(e): void => set({ [key]: e.target.value.trim() })} className={cn(controlClassName, 'h-9')} />
      </div>
    </div>
  );

  // Preview colors: the chosen ones, or what the site falls back to
  const brand = isHexColor(primaryColor) ? primaryColor : '#c4520a';
  const mainBg = isHexColor(value.buttonBg) ? value.buttonBg : brand;
  const mainText = isHexColor(value.buttonText) ? value.buttonText : readableTextOn(mainBg);
  const altBg = isHexColor(value.secondaryBg) ? value.secondaryBg : '#eceef3';
  const altText = isHexColor(value.secondaryText) ? value.secondaryText : readableTextOn(altBg);

  return (
    <div className="space-y-6">
      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <fieldset disabled={!canEdit}>
          <legend className="text-sm font-semibold text-foreground">Orden del menú</legend>
          <p className="mt-0.5 mb-3 text-xs text-muted-foreground">Usa las flechas para cambiar el orden y el ojo para ocultar un enlace. Los enlaces sin contenido (p. ej. Preguntas sin preguntas) no se muestran.</p>
          <ol className="space-y-1.5">
            {value.navOrder.map((key, i) => {
              const hidden = value.navHidden.includes(key);
              return (
                <li key={key} className={cn('flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-1.5', hidden && 'border-dashed opacity-60')}>
                  <span className="w-5 text-xs font-semibold text-muted-foreground">{i + 1}</span>
                  <span className={cn('flex-1 text-sm font-medium text-foreground', hidden && 'line-through')}>{SITE_HEADER_NAV_LABELS[key]}</span>
                  <IconButton label={hidden ? `Mostrar ${SITE_HEADER_NAV_LABELS[key]}` : `Ocultar ${SITE_HEADER_NAV_LABELS[key]}`} icon={hidden ? EyeOff : Eye} disabled={!canEdit} onClick={(): void => toggle(key)} />
                  <IconButton label="Subir" icon={ArrowUp} disabled={!canEdit || i === 0} onClick={(): void => set({ navOrder: move(value.navOrder, i, i - 1) })} />
                  <IconButton label="Bajar" icon={ArrowDown} disabled={!canEdit || i === value.navOrder.length - 1} onClick={(): void => set({ navOrder: move(value.navOrder, i, i + 1) })} />
                </li>
              );
            })}
          </ol>
        </fieldset>

        <fieldset disabled={!canEdit} className="space-y-4">
          <legend className="text-sm font-semibold text-foreground">Color de los botones</legend>
          <p className="-mt-2 text-xs text-muted-foreground">Se aplica en todo el sitio público: botón «Ingresar» del encabezado, portada, secciones y página Nosotros. Vacío: color de la marca.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {colorField('buttonBg', 'Botón principal: fondo', brand)}
            {colorField('buttonText', 'Botón principal: texto', readableTextOn(mainBg))}
            {colorField('secondaryBg', 'Botón secundario: fondo', altBg)}
            {colorField('secondaryText', 'Botón secundario: texto', readableTextOn(altBg))}
          </div>
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface p-4" aria-label="Vista previa de los botones">
            <span className="inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold" style={{ background: mainBg, color: mainText }}>
              <MorphIcon icon={LogIn} size={14} />
              Ingresar
            </span>
            <span className="inline-flex h-10 items-center rounded-full px-5 text-sm font-semibold" style={{ background: mainBg, color: mainText }}>
              Matricularme
            </span>
            <span className="inline-flex h-10 items-center rounded-full px-5 text-sm font-semibold" style={{ background: altBg, color: altText }}>
              Ver más
            </span>
          </div>
        </fieldset>
      </div>
      {header && canEdit && (
        <button type="button" className="btn-alt h-8 px-3 text-xs" onClick={(): void => onChange(undefined)}>
          <MorphIcon icon={RotateCcw} size={13} />
          Volver al encabezado original
        </button>
      )}
    </div>
  );
};
