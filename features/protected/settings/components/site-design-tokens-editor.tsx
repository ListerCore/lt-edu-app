'use client';

import { useId, useState, type JSX } from 'react';
import { AlertTriangle, Moon, RotateCcw, Sun } from 'lucide';
import { Input } from '@/components/ui/input';
import { MorphIcon } from '@/components/ui/morph-icon';
import { controlClassName } from '@/features/protected/academic/components/academic-ui';
import { isHexColor } from '@/lib/brand';
import {
  hasAnyDesignTokens,
  SITE_COLOR_TOKEN_FIELDS,
  siteTokensCss,
  TOKEN_SPACING_OPTIONS,
  TOKEN_SURFACE_OPTIONS,
  TOKEN_TYPOGRAPHY_OPTIONS,
  tokenContrastWarnings,
  type TokenOption,
} from '@/lib/site-design-tokens';
import { parseSectionRadiusPx } from '@/lib/site-sections';
import type {
  SiteColorTokens,
  SiteCustomizationLevel,
  SiteDesignChoice,
  SiteDesignTokens,
  SiteSpacingTokens,
  SiteSurfaceTokens,
  SiteTypographyTokens,
} from '@/lib/types';
import { cn } from '@/lib/utils';
import { RadiusSliderPreview } from './radius-slider-preview';

interface SiteDesignTokensEditorProps {
  design: SiteDesignChoice;
  level: SiteCustomizationLevel;
  hasBrandPalette: boolean;
  canEdit: boolean;
  error?: string;
  onChange: (next: SiteDesignChoice) => void;
}

const SelectToken = ({
  label,
  value,
  options,
  disabled,
  onChange,
}: {
  label: string;
  value: string | undefined;
  options: readonly TokenOption[];
  disabled: boolean;
  onChange: (next: string | undefined) => void;
}): JSX.Element => {
  const id = useId();
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-xs font-medium text-foreground">
        {label}
      </label>
      <select
        id={id}
        value={value ?? ''}
        disabled={disabled}
        onChange={(e): void => onChange(e.target.value || undefined)}
        className={controlClassName}
      >
        <option value="">Seguir estilo activo</option>
        {options.map((opt) => (
          <option key={opt.key} value={opt.key}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};

const ColorTokenField = ({
  label,
  hint,
  value,
  disabled,
  onChange,
}: {
  label: string;
  hint: string;
  value: string | undefined;
  disabled: boolean;
  onChange: (next: string | undefined) => void;
}): JSX.Element => {
  const id = useId();
  const hex = value ?? '';
  const swatch = isHexColor(hex) ? hex : '#e2e8f0';

  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-xs font-medium text-foreground">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={`Selector de color para ${label}`}
          value={swatch}
          disabled={disabled}
          onChange={(e): void => onChange(e.target.value.toLowerCase())}
          className="h-9 w-10 shrink-0 cursor-pointer rounded-md border border-border bg-background p-0.5 disabled:cursor-not-allowed disabled:opacity-60"
        />
        <Input
          id={id}
          value={hex}
          maxLength={7}
          placeholder="#rrggbb (opcional)"
          disabled={disabled}
          onChange={(e): void => {
            const v = e.target.value.trim();
            onChange(v === '' ? undefined : v);
          }}
          className="h-9 font-mono text-xs"
        />
        {hex && (
          <button
            type="button"
            disabled={disabled}
            onClick={(): void => onChange(undefined)}
            aria-label={`Restablecer ${label}`}
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-md border border-border px-2 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-50"
          >
            <MorphIcon icon={RotateCcw} size={13} />
          </button>
        )}
      </div>
      <p className="text-[11px] leading-4 text-muted-foreground">{hint}</p>
    </div>
  );
};

const GroupHeader = ({
  title,
  badge,
  hasValues,
  disabled,
  onReset,
}: {
  title: string;
  badge?: string;
  hasValues: boolean;
  disabled: boolean;
  onReset: () => void;
}): JSX.Element => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
    <div className="flex items-center gap-2">
      <h4 className="text-xs font-semibold text-foreground">{title}</h4>
      {badge && <span className="pill bg-secondary text-muted-foreground">{badge}</span>}
    </div>
    {hasValues && (
      <button
        type="button"
        disabled={disabled}
        onClick={onReset}
        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-50"
      >
        <MorphIcon icon={RotateCcw} size={12} />
        Restablecer grupo
      </button>
    )}
  </div>
);

const cleanGroup = <T extends object>(group: T): T | undefined => {
  const entries = Object.entries(group).filter(([, v]) => v !== undefined && v !== '');
  return entries.length > 0 ? (Object.fromEntries(entries) as T) : undefined;
};

export const SiteDesignTokensEditor = ({
  design,
  level,
  hasBrandPalette,
  canEdit,
  error,
  onChange,
}: SiteDesignTokensEditorProps): JSX.Element | null => {
  const [previewScheme, setPreviewScheme] = useState<'light' | 'dark'>('light');

  // Basic level hides all extended token cards (tokens keep applying on the public site)
  if (level === 'basic') return null;

  const isAdvanced = level === 'advanced';
  const tokens: SiteDesignTokens = design.tokens ?? {};
  const anyTokens = hasAnyDesignTokens(tokens);
  const warnings = tokenContrastWarnings(tokens, previewScheme, hasBrandPalette);
  const previewCss = siteTokensCss(tokens);

  const patchTokens = (patch: Partial<SiteDesignTokens>): void => {
    const next: SiteDesignTokens = { ...tokens, ...patch };
    const compacted = cleanGroup(next);
    onChange({ ...design, tokens: compacted });
  };

  const setColor = (k: keyof SiteColorTokens, v: string | undefined): void => {
    patchTokens({ colors: cleanGroup({ ...(tokens.colors ?? {}), [k]: v }) });
  };
  const setTypography = (k: keyof SiteTypographyTokens, v: string | undefined): void => {
    patchTokens({ typography: cleanGroup({ ...(tokens.typography ?? {}), [k]: v }) });
  };
  const setSpacing = (k: keyof SiteSpacingTokens, v: string | undefined): void => {
    patchTokens({ spacing: cleanGroup({ ...(tokens.spacing ?? {}), [k]: v }) });
  };
  const setSurface = (k: keyof SiteSurfaceTokens, v: string | undefined): void => {
    patchTokens({ surface: cleanGroup({ ...(tokens.surface ?? {}), [k]: v }) });
  };

  return (
    <div className="space-y-5 rounded-2xl border border-border bg-surface/40 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Design System extendido (tokens globales)</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Ajustes opcionales que solo aplican al sitio público. Vacío o «Seguir estilo activo» mantiene el diseño actual.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div role="radiogroup" aria-label="Esquema de la vista previa" className="inline-flex gap-1 rounded-lg bg-secondary p-1">
            <button
              type="button"
              role="radio"
              aria-checked={previewScheme === 'light'}
              onClick={(): void => setPreviewScheme('light')}
              className={cn(
                'inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium transition-colors',
                previewScheme === 'light' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <MorphIcon icon={Sun} size={12} />
              Claro
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={previewScheme === 'dark'}
              onClick={(): void => setPreviewScheme('dark')}
              className={cn(
                'inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium transition-colors',
                previewScheme === 'dark' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <MorphIcon icon={Moon} size={12} />
              Oscuro
            </button>
          </div>

          {anyTokens && (
            <button
              type="button"
              disabled={!canEdit}
              onClick={(): void => onChange({ ...design, tokens: undefined })}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-60"
            >
              <MorphIcon icon={RotateCcw} size={13} />
              Restaurar tokens por defecto
            </button>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
          {error}
        </p>
      )}

      {/* Scoped mini-preview for light & dark schemes */}
      <div className={cn('rounded-xl border border-border p-3', previewScheme === 'dark' && 'dark')}>
        {previewCss && <style dangerouslySetInnerHTML={{ __html: previewCss }} />}
        <div
          data-site-public=""
          data-site-style={design.style}
          className="rounded-lg bg-background p-4 text-foreground transition-colors"
        >
          <div className="site-container space-y-3" style={{ paddingBlock: '0.25rem' }}>
            <div className="site-heading space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-brand">Vista previa ({previewScheme === 'dark' ? 'Oscuro' : 'Claro'})</p>
              <h4 className="site-title text-lg font-bold text-foreground">Título de ejemplo de la institución</h4>
              <p className="text-xs text-muted-foreground">Texto secundario y descripción de bloque con los tokens activos.</p>
            </div>
            <div className="site-card rounded-xl border border-border bg-surface p-3.5" style={{ boxShadow: 'var(--site-shadow)' }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-foreground">Tarjeta de muestra</span>
                <div className="flex flex-wrap gap-1.5 text-[11px] font-medium">
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-secondary-foreground">Secundario</span>
                  <span className="rounded-full px-2.5 py-0.5 text-white" style={{ backgroundColor: 'var(--success, #18794e)' }}>Éxito</span>
                  <span className="rounded-full px-2.5 py-0.5 text-white" style={{ backgroundColor: 'var(--warning, #915930)' }}>Aviso</span>
                  <span className="rounded-full px-2.5 py-0.5 text-white" style={{ backgroundColor: 'var(--destructive, #c20e4d)' }}>Error</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {warnings.length > 0 && (
        <div className="space-y-1 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
          <div className="flex items-center gap-1.5 font-semibold">
            <MorphIcon icon={AlertTriangle} size={14} />
            <span>Alertas de contraste WCAG (no bloquean el guardado)</span>
          </div>
          <ul className="list-disc space-y-0.5 pl-5">
            {warnings.map((w) => (
              <li key={w.pair}>
                <strong>{w.pair}:</strong> {w.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 7.1 Semantic palette (Advanced only) */}
      {isAdvanced && (
        <div className="space-y-4 rounded-xl border border-border bg-background p-4">
          <GroupHeader
            title="7.1 Paleta semántica extendida"
            hasValues={Boolean(tokens.colors)}
            disabled={!canEdit}
            onReset={(): void => patchTokens({ colors: undefined })}
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SITE_COLOR_TOKEN_FIELDS.map((f) => (
              <ColorTokenField
                key={f.key}
                label={f.label}
                hint={f.hint}
                value={tokens.colors?.[f.key]}
                disabled={!canEdit}
                onChange={(v): void => setColor(f.key, v)}
              />
            ))}
          </div>
        </div>
      )}

      {/* 7.2 Typography (base fields in Intermediate+, fine fields in Advanced) */}
      <div className="space-y-4 rounded-xl border border-border bg-background p-4">
        <GroupHeader
          title="7.2 Sistema tipográfico"
          badge={!isAdvanced ? 'Básico/Intermedio' : undefined}
          hasValues={Boolean(tokens.typography)}
          disabled={!canEdit}
          onReset={(): void => patchTokens({ typography: undefined })}
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <SelectToken label="Familia tipográfica" value={tokens.typography?.fontFamily} options={TOKEN_TYPOGRAPHY_OPTIONS.fontFamily} disabled={!canEdit} onChange={(v): void => setTypography('fontFamily', v)} />
          <SelectToken label="Escala de títulos" value={tokens.typography?.headingScale} options={TOKEN_TYPOGRAPHY_OPTIONS.headingScale} disabled={!canEdit} onChange={(v): void => setTypography('headingScale', v)} />
          <SelectToken label="Escala de cuerpo" value={tokens.typography?.bodyScale} options={TOKEN_TYPOGRAPHY_OPTIONS.bodyScale} disabled={!canEdit} onChange={(v): void => setTypography('bodyScale', v)} />
          {isAdvanced && (
            <>
              <SelectToken label="Peso de títulos" value={tokens.typography?.headingWeight} options={TOKEN_TYPOGRAPHY_OPTIONS.headingWeight} disabled={!canEdit} onChange={(v): void => setTypography('headingWeight', v)} />
              <SelectToken label="Interlineado" value={tokens.typography?.lineHeight} options={TOKEN_TYPOGRAPHY_OPTIONS.lineHeight} disabled={!canEdit} onChange={(v): void => setTypography('lineHeight', v)} />
              <SelectToken label="Espaciado de letras" value={tokens.typography?.letterSpacing} options={TOKEN_TYPOGRAPHY_OPTIONS.letterSpacing} disabled={!canEdit} onChange={(v): void => setTypography('letterSpacing', v)} />
              <SelectToken label="Alineación de encabezados" value={tokens.typography?.textAlign} options={TOKEN_TYPOGRAPHY_OPTIONS.textAlign} disabled={!canEdit} onChange={(v): void => setTypography('textAlign', v)} />
            </>
          )}
        </div>
      </div>

      {/* 7.3 Spacing (base fields in Intermediate+, fine fields in Advanced) */}
      <div className="space-y-4 rounded-xl border border-border bg-background p-4">
        <GroupHeader
          title="7.3 Escala de espaciados"
          badge={!isAdvanced ? 'Básico/Intermedio' : undefined}
          hasValues={Boolean(tokens.spacing)}
          disabled={!canEdit}
          onReset={(): void => patchTokens({ spacing: undefined })}
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <SelectToken label="Espaciado entre secciones" value={tokens.spacing?.sectionSpacing} options={TOKEN_SPACING_OPTIONS.sectionSpacing} disabled={!canEdit} onChange={(v): void => setSpacing('sectionSpacing', v)} />
          <SelectToken label="Ancho de contenedor" value={tokens.spacing?.containerWidth} options={TOKEN_SPACING_OPTIONS.containerWidth} disabled={!canEdit} onChange={(v): void => setSpacing('containerWidth', v)} />
          <SelectToken label="Separación entre tarjetas (gap)" value={tokens.spacing?.gapScale} options={TOKEN_SPACING_OPTIONS.gapScale} disabled={!canEdit} onChange={(v): void => setSpacing('gapScale', v)} />
          {isAdvanced && (
            <>
              <SelectToken label="Relleno interno (padding)" value={tokens.spacing?.paddingScale} options={TOKEN_SPACING_OPTIONS.paddingScale} disabled={!canEdit} onChange={(v): void => setSpacing('paddingScale', v)} />
              <SelectToken label="Margen de encabezados" value={tokens.spacing?.marginScale} options={TOKEN_SPACING_OPTIONS.marginScale} disabled={!canEdit} onChange={(v): void => setSpacing('marginScale', v)} />
              <SelectToken label="Padding lateral del contenedor" value={tokens.spacing?.containerPadding} options={TOKEN_SPACING_OPTIONS.containerPadding} disabled={!canEdit} onChange={(v): void => setSpacing('containerPadding', v)} />
            </>
          )}
        </div>
      </div>

      {/* 7.4 Surface, grids & motion (Advanced only; Border Radius edits design.sectionRadius per D-2) */}
      {isAdvanced && (
        <div className="space-y-4 rounded-xl border border-border bg-background p-4">
          <GroupHeader
            title="7.4 Superficie, grillas y movimiento"
            hasValues={Boolean(tokens.surface)}
            disabled={!canEdit}
            onReset={(): void => patchTokens({ surface: undefined })}
          />
          <RadiusSliderPreview
            label="Border Radius global (secciones y tarjetas)"
            description="Comparte el mismo valor que «Estilo general, fondo y redondeo»."
            valuePx={parseSectionRadiusPx(design.sectionRadius, design.style)}
            max={40}
            isAuto={design.sectionRadius === ''}
            previewVariant="section"
            disabled={!canEdit}
            onChangePx={(px): void => onChange({ ...design, sectionRadius: `${px}px` })}
            onResetAuto={(): void => onChange({ ...design, sectionRadius: '' })}
          />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <SelectToken label="Sombras" value={tokens.surface?.shadow} options={TOKEN_SURFACE_OPTIONS.shadow} disabled={!canEdit} onChange={(v): void => setSurface('shadow', v)} />
            <SelectToken label="Densidad de grilla (≥ 1024 px)" value={tokens.surface?.gridDensity} options={TOKEN_SURFACE_OPTIONS.gridDensity} disabled={!canEdit} onChange={(v): void => setSurface('gridDensity', v)} />
            <SelectToken label="Estrategia Z-Index" value={tokens.surface?.zIndexStrategy} options={TOKEN_SURFACE_OPTIONS.zIndexStrategy} disabled={!canEdit} onChange={(v): void => setSurface('zIndexStrategy', v)} />
            <SelectToken label="Transiciones" value={tokens.surface?.transitionStyle} options={TOKEN_SURFACE_OPTIONS.transitionStyle} disabled={!canEdit} onChange={(v): void => setSurface('transitionStyle', v)} />
            <SelectToken label="Duración de animaciones" value={tokens.surface?.animationDuration} options={TOKEN_SURFACE_OPTIONS.animationDuration} disabled={!canEdit} onChange={(v): void => setSurface('animationDuration', v)} />
          </div>
        </div>
      )}
    </div>
  );
};
