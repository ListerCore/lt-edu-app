'use client';

import { useId, type JSX, type ReactNode } from 'react';
import { RotateCcw, TriangleAlert, X } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import { controlClassName } from '@/features/protected/academic/components/academic-ui';
import { emptySectionStyle, SECTION_BREAKPOINTS, SECTION_STYLE_FIELDS, SECTION_STYLE_OPTIONS, sectionContrastWarnings, type SiteBreakpoint, type StyleOption } from '@/lib/site-section-styles';
import { SITE_VARIANTS } from '@/lib/site-sections';
import type { SiteConfig, SiteSectionKey, SiteSectionResponsiveStyle, SiteSectionStyle } from '@/lib/types';
import { cn } from '@/lib/utils';
import { SiteSectionPreview, ViewportSwitcher } from './site-section-preview';

// Configuración › Sitio web › Secciones › Editor visual (platform superadmin only): how one home block looks, stored in
// design.sectionStyles[k]. Every control starts in "Según el estilo", which keeps the block exactly as the site style
// draws it; the preview shows the real block at the chosen screen size, and the screen picked there is also the one
// the responsive controls edit

interface VisualEditorProps {
  k: SiteSectionKey;
  label: string;
  value: SiteSectionStyle | undefined;
  variant: string;
  previewSite: SiteConfig;
  viewport: SiteBreakpoint;
  canEdit: boolean;
  error?: string;
  // An empty style (undefined) removes the block from design.sectionStyles
  onChange: (next: SiteSectionStyle | undefined) => void;
  onVariantChange: (variant: string) => void;
  onViewportChange: (next: SiteBreakpoint) => void;
}

type ChoiceField = keyof typeof SECTION_STYLE_FIELDS;

const selectClass = cn(controlClassName, 'h-9 rounded-md border border-input bg-background px-2 text-sm');

const Select = ({ label, value, options, disabled, onChange, inheritLabel = 'Según el estilo' }: { label: string; value: string; options: StyleOption[]; disabled: boolean; onChange: (v: string) => void; inheritLabel?: string }): JSX.Element => {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <select id={id} value={value} disabled={disabled} onChange={(e): void => onChange(e.target.value)} className={cn(selectClass, value && 'border-brand/50 text-foreground')}>
        <option value="">{inheritLabel}</option>
        {options.map(({ key, label: name }) => (
          <option key={key} value={key}>
            {name}
          </option>
        ))}
      </select>
    </div>
  );
};

// Optional #rrggbb: a swatch picker plus the code; empty follows the theme
const ColorInput = ({ label, value, disabled, onChange, hint }: { label: string; value: string; disabled: boolean; onChange: (v: string) => void; hint?: string }): JSX.Element => {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <div className="flex items-center gap-1.5">
        <input type="color" aria-label={`${label}: elegir color`} value={value || '#ffffff'} disabled={disabled} onChange={(e): void => onChange(e.target.value.toLowerCase())} className="h-9 w-10 shrink-0 cursor-pointer rounded-md border border-input bg-background p-1 disabled:cursor-not-allowed" />
        <input id={id} value={value} placeholder="Según el tema" maxLength={7} disabled={disabled} onChange={(e): void => onChange(e.target.value.trim().toLowerCase())} className={cn(selectClass, 'min-w-0 font-mono')} aria-invalid={Boolean(value) && !/^#[0-9a-f]{6}$/.test(value)} />
        {value && !disabled && (
          <button type="button" aria-label={`Quitar ${label.toLowerCase()}`} title="Quitar" onClick={(): void => onChange('')} className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground">
            <MorphIcon icon={X} size={14} />
          </button>
        )}
      </div>
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
};

const Group = ({ title, hint, open, children }: { title: string; hint: string; open?: boolean; children: ReactNode }): JSX.Element => (
  <details open={open} className="group rounded-xl border border-border bg-background">
    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
      <span>
        <span className="block text-sm font-semibold text-foreground">{title}</span>
        <span className="block text-xs text-muted-foreground">{hint}</span>
      </span>
      <span aria-hidden="true" className="text-muted-foreground transition-transform group-open:rotate-180">
        ▾
      </span>
    </summary>
    <div className="grid gap-3 border-t border-border px-4 py-4 sm:grid-cols-2">{children}</div>
  </details>
);

// Which controls make sense for each block: media only where cards carry icons or images
const hasCardMedia = (k: SiteSectionKey): boolean => k === 'platform' || k === 'benefits' || k === 'modalities' || k === 'enrollment';
const hasGrid = (k: SiteSectionKey): boolean => k !== 'faq' && k !== 'cta';

export const SiteSectionVisualEditor = ({ k, label, value, variant, previewSite, viewport, canEdit, error, onChange, onVariantChange, onViewportChange }: VisualEditorProps): JSX.Element => {
  const style = value ?? emptySectionStyle();
  const disabled = !canEdit;
  const set = (patch: Partial<SiteSectionStyle>): void => onChange({ ...style, ...patch });
  const choice = (field: ChoiceField, name: string, options = SECTION_STYLE_OPTIONS[SECTION_STYLE_FIELDS[field]]): JSX.Element => <Select label={name} value={style[field]} options={options} disabled={disabled} onChange={(v): void => set({ [field]: v })} />;
  const bp = SECTION_BREAKPOINTS.find((b) => b.key === viewport) ?? SECTION_BREAKPOINTS[0];
  const responsive = style[viewport];
  const setResponsive = (patch: Partial<SiteSectionResponsiveStyle>): void => set({ [viewport]: { ...responsive, ...patch } });
  const columns: StyleOption[] = Array.from({ length: bp.maxColumns }, (_, i) => ({ key: String(i + 1), label: i === 0 ? '1 columna' : `${i + 1} columnas` }));
  const warnings = sectionContrastWarnings(style, previewSite.brand?.primaryColor);
  const variants = SITE_VARIANTS[k];
  const changed = value !== undefined;

  return (
    <div className="grid gap-6 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <fieldset disabled={disabled} className="min-w-0 space-y-3">
        <legend className="sr-only">Editor visual de {label}</legend>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-md text-xs text-muted-foreground">Todo empieza en «Según el estilo»: la sección se ve como la dibuja el estilo del sitio. Solo se guarda lo que cambies.</p>
          <button type="button" disabled={disabled || !changed} onClick={(): void => onChange(undefined)} className="btn-alt h-9 px-3 text-sm">
            <MorphIcon icon={RotateCcw} size={14} />
            Restaurar diseño por defecto
          </button>
        </div>

        <Group title="Posición y layout" hint="Variante, alineación, ancho y espacios" open>
          {variants.length > 1 && <Select label="Variante de la sección" value={variant} options={variants} disabled={disabled} inheritLabel="Por defecto" onChange={(v): void => onVariantChange(v || variants[0].key)} />}
          {choice('align', 'Alineación del encabezado y el contenido')}
          {choice('width', 'Ancho del contenedor')}
          {choice('padding', 'Espacio arriba y abajo')}
          {hasGrid(k) && choice('gap', 'Separación entre tarjetas')}
        </Group>

        {hasCardMedia(k) && (
          <Group title="Imagen, ícono y base" hint="Qué muestra cada tarjeta y cómo se ve su ícono">
            {choice('mediaMode', 'Mostrar en las tarjetas')}
            {choice('mediaPosition', 'Posición del ícono o imagen')}
            {choice('iconStyle', 'Base del ícono')}
            {choice('iconShape', 'Forma de la base')}
            {choice('iconSize', 'Tamaño del ícono')}
            {choice('imageAspect', 'Proporción de las imágenes')}
            {choice('imageFit', 'Ajuste de las imágenes')}
            {choice('imageRadius', 'Redondeo de las imágenes')}
          </Group>
        )}
        {!hasCardMedia(k) && (
          <Group title="Imagen de la sección" hint="Ajustes de la imagen opcional de la sección">
            {choice(
              'mediaPosition',
              'Posición de la imagen de sección',
              SECTION_STYLE_OPTIONS.mediaPosition.filter((o) => o.key === 'top' || o.key === 'section_bg' || o.key === 'section_split'),
            )}
            {choice('imageAspect', 'Proporción de la imagen')}
            {choice('imageFit', 'Ajuste de la imagen')}
            {choice('imageRadius', 'Redondeo de la imagen')}
          </Group>
        )}

        <Group title="Tipografía y tamaños" hint="Título, descripción y textos de las tarjetas">
          {choice('titleSize', 'Tamaño del título')}
          {choice('titleWeight', 'Grosor del título')}
          {choice('subtitleSize', 'Tamaño de la descripción')}
          {k !== 'cta' && choice('bodySize', 'Tamaño del texto de tarjetas')}
        </Group>

        <Group title="Colores y superficies" hint="Fondos, textos y color de acento">
          {choice('background', 'Fondo de la sección')}
          {style.background === 'custom' ? <ColorInput label="Color del fondo" value={style.backgroundColor} disabled={disabled} onChange={(v): void => set({ backgroundColor: v })} /> : <div className="hidden sm:block" />}
          {k !== 'cta' || variant === 'simple' ? choice('cardBackground', 'Fondo de las tarjetas') : null}
          {style.cardBackground === 'custom' && <ColorInput label="Color de las tarjetas" value={style.cardBackgroundColor} disabled={disabled} onChange={(v): void => set({ cardBackgroundColor: v })} hint="El texto de las tarjetas se ajusta solo para leerse bien." />}
          <ColorInput label="Texto principal" value={style.textColor} disabled={disabled} onChange={(v): void => set({ textColor: v })} hint="Con un fondo que sigue al tema, solo se aplica en tema claro." />
          <ColorInput label="Texto secundario" value={style.mutedColor} disabled={disabled} onChange={(v): void => set({ mutedColor: v })} />
          <ColorInput label="Acento e íconos" value={style.accentColor} disabled={disabled} onChange={(v): void => set({ accentColor: v })} hint="Etiqueta, palabras resaltadas e íconos." />
          {warnings.length > 0 && (
            <div role="status" className="flex gap-2 rounded-lg border border-warning/40 bg-warning/10 p-3 text-xs text-foreground sm:col-span-2">
              <MorphIcon icon={TriangleAlert} size={16} className="shrink-0 text-warning" />
              <ul className="space-y-1">
                {warnings.map((w) => (
                  <li key={`${w.field}-${w.message}`}>{w.message}</li>
                ))}
              </ul>
            </div>
          )}
        </Group>

        <Group title="Bordes y sombras" hint="Redondeo, borde y sombra de las tarjetas">
          {choice('cardRadius', 'Redondeo de las tarjetas')}
          {choice('border', 'Borde')}
          {choice('shadow', 'Sombra')}
        </Group>

        <Group title="Responsividad" hint="Ajustes por tamaño de pantalla" open>
          <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
            <span className="text-xs text-muted-foreground">
              Editando: <strong className="text-foreground">{bp.label}</strong> ({bp.key === 'desktop' ? 'desde 1024 px' : bp.key === 'tablet' ? '768 a 1023 px' : 'menos de 768 px'})
            </span>
            <ViewportSwitcher value={viewport} onChange={onViewportChange} label="Tamaño de pantalla a editar" />
          </div>
          {hasGrid(k) && <Select label="Columnas" value={responsive.columns} options={columns} disabled={disabled} inheritLabel="Automático" onChange={(v): void => setResponsive({ columns: v })} />}
          <Select label="Alineación" value={responsive.align} options={SECTION_STYLE_OPTIONS.align} disabled={disabled} inheritLabel="Como en general" onChange={(v): void => setResponsive({ align: v })} />
          <Select label="Íconos e imágenes" value={responsive.media} options={SECTION_STYLE_OPTIONS.media} disabled={disabled} inheritLabel="Como en general" onChange={(v): void => setResponsive({ media: v })} />
          <Select label="Espacio arriba y abajo" value={responsive.padding} options={SECTION_STYLE_OPTIONS.padding2} disabled={disabled} inheritLabel="Como en general" onChange={(v): void => setResponsive({ padding: v })} />
        </Group>

        {error && <p className="text-sm text-destructive">{error}</p>}
      </fieldset>

      <div className="min-w-0 space-y-3 2xl:sticky 2xl:top-20 2xl:self-start">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-foreground">Vista previa en vivo</p>
          <ViewportSwitcher value={viewport} onChange={onViewportChange} />
        </div>
        <SiteSectionPreview site={previewSite} k={k} viewport={viewport} />
        <p className="text-xs text-muted-foreground">Usa los textos y colores del formulario aunque no estén guardados. Los niveles y las formas de atención son de ejemplo.</p>
      </div>
    </div>
  );
};
