'use client';

import { useState, type JSX } from 'react';
import { ArrowDown, ArrowUp, LoaderCircle, Plus, Trash2, WandSparkles, X } from 'lucide';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { MorphIcon } from '@/components/ui/morph-icon';
import { Switch } from '@/components/ui/switch';
import { controlClassName } from '@/features/protected/academic/components/academic-ui';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import type { InstitutionType } from '@/features/protected/dashboard/types';
import { SITE_VARIANTS } from '@/lib/site-sections';
import {
  buildAcademicArchitectureFromSystem,
  parseAcademicArchitecture,
  serializeAcademicArchitecture,
  STRUCTURE_COMPONENT_KINDS,
  STRUCTURE_FIELD_KINDS,
  type AcademicArchitectureComponent,
  type AcademicArchitectureField,
  type AcademicArchitectureModel,
  type AcademicArchitecturePeriod,
  type StructureComponentKind,
  type StructureFieldKind,
} from '@/lib/site-structure-architecture';
import type { SiteSectionItem } from '@/lib/types';
import { cn } from '@/lib/utils';
import { getAcademicArchitectureSourceAction } from '../actions/get-academic-architecture-source';

interface SiteStructureArchitectureEditorProps {
  items: SiteSectionItem[];
  type: InstitutionType;
  variant: string;
  canEdit: boolean;
  onChange: (items: SiteSectionItem[]) => void;
  onVariantChange?: (variant: string) => void;
}

const moveItem = <T,>(list: T[], from: number, to: number): T[] => {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [picked] = next.splice(from, 1);
  next.splice(to, 0, picked);
  return next;
};

const SmallIconButton = ({
  label,
  icon,
  disabled,
  danger,
  onClick,
}: {
  label: string;
  icon: typeof Plus;
  disabled?: boolean;
  danger?: boolean;
  onClick: () => void;
}): JSX.Element => (
  <button
    type="button"
    aria-label={label}
    title={label}
    disabled={disabled}
    onClick={onClick}
    className={cn(
      'flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:pointer-events-none disabled:opacity-35',
      danger && 'hover:text-destructive',
    )}
  >
    <MorphIcon icon={icon} size={14} />
  </button>
);

export const SiteStructureArchitectureEditor = ({
  items,
  type,
  variant,
  canEdit,
  onChange,
  onVariantChange,
}: SiteStructureArchitectureEditorProps): JSX.Element => {
  const slug = useInstitutionSlug();
  const [generating, setGenerating] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'info' | 'error'; text: string } | null>(null);

  const isArchitecture = variant === 'architecture';
  const variantLabel = SITE_VARIANTS.structure.find((v) => v.key === variant)?.label ?? 'Línea de tiempo';

  const model: AcademicArchitectureModel =
    parseAcademicArchitecture(items) ??
    buildAcademicArchitectureFromSystem({ institutionType: type, levels: [] });

  const commit = (next: AcademicArchitectureModel): void => {
    onChange(serializeAcademicArchitecture(next));
  };

  const handleGenerateFromSystem = async (): Promise<void> => {
    if (!canEdit || generating) return;
    setGenerating(true);
    setNotice(null);
    const res = await getAcademicArchitectureSourceAction(slug);
    setGenerating(false);
    if (!res.ok) {
      setNotice({ tone: 'error', text: res.message });
      return;
    }
    onChange(res.data.items);
    onVariantChange?.('architecture');
    setNotice({ tone: 'info', text: res.data.summary });
  };

  const updatePeriod = (idx: number, patch: Partial<AcademicArchitecturePeriod>): void => {
    commit({
      ...model,
      periods: model.periods.map((p, i) => (i === idx ? { ...p, ...patch } : p)),
    });
  };

  const updateField = (idx: number, patch: Partial<AcademicArchitectureField>): void => {
    commit({
      ...model,
      fields: model.fields.map((f, i) => (i === idx ? { ...f, ...patch } : f)),
    });
  };

  const updateComponent = (idx: number, patch: Partial<AcademicArchitectureComponent>): void => {
    commit({
      ...model,
      components: model.components.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
    });
  };

  return (
    <div className="space-y-5">
      {/* Top action bar: variant selector (when superadmin) + Generate from system button */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand/25 bg-brand-soft/40 p-3.5 dark:bg-brand-soft/15">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-foreground">Estructura visual y datos del sistema</span>
            {!onVariantChange && (
              <span className="pill bg-background text-muted-foreground">Diseño: {variantLabel}</span>
            )}
          </div>
          <p className="text-xs leading-5 text-muted-foreground">
            Genera automáticamente el diagrama jerárquico usando los ciclos, grados, periodos y áreas curriculares registradas en el sistema.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onVariantChange && (
            <div role="radiogroup" aria-label="Diseño de estructura académica" className="flex gap-1 rounded-lg bg-background p-1 shadow-2xs">
              {SITE_VARIANTS.structure.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  role="radio"
                  aria-checked={variant === opt.key}
                  disabled={!canEdit}
                  onClick={(): void => onVariantChange(opt.key)}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50',
                    variant === opt.key
                      ? 'bg-brand-soft text-brand'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {canEdit && (
            <button
              type="button"
              disabled={generating}
              onClick={handleGenerateFromSystem}
              className="btn-brand h-9 px-3.5 text-xs sm:text-sm"
            >
              <MorphIcon
                icon={generating ? LoaderCircle : WandSparkles}
                size={15}
                className={generating ? 'animate-spin' : undefined}
              />
              {generating ? 'Generando…' : 'Generar con datos del sistema'}
            </button>
          )}
        </div>
      </div>

      {notice && (
        <p
          role={notice.tone === 'error' ? 'alert' : 'status'}
          className={cn(
            'rounded-xl border px-3.5 py-2.5 text-xs font-medium',
            notice.tone === 'error'
              ? 'border-destructive/40 bg-destructive/10 text-destructive'
              : 'border-brand/30 bg-brand-soft/60 text-foreground',
          )}
        >
          {notice.text}
        </p>
      )}

      {!isArchitecture ? (
        <p className="rounded-xl border border-dashed border-border bg-surface/60 px-4 py-3 text-xs leading-5 text-muted-foreground">
          En el modo <strong>{variantLabel}</strong>, esta sección muestra automáticamente los ciclos, niveles y grados activos desde{' '}
          <strong>Estructura académica</strong>. Haz clic en <strong>Generar con datos del sistema</strong>{' '}
          {onVariantChange ? 'o elige «Arquitectura académica» ' : ''}si deseas mostrar el diagrama completo de periodos, áreas curriculares, unidades y componentes.
        </p>
      ) : (
        <fieldset disabled={!canEdit} className="space-y-5">
          {/* 1. Root header */}
          <div className="space-y-3 rounded-xl border border-border p-4">
            <h4 className="text-sm font-semibold text-foreground">1. Encabezado raíz (Año y ciclo / nivel)</h4>
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField id="arch-root-title" label="Título principal">
                <Input
                  id="arch-root-title"
                  value={model.rootTitle}
                  maxLength={80}
                  placeholder="Ej.: Año académico 2027"
                  onChange={(e): void => commit({ ...model, rootTitle: e.target.value })}
                  className={controlClassName}
                />
              </FormField>
              <FormField id="arch-root-subtitle" label="Subtítulo">
                <Input
                  id="arch-root-subtitle"
                  value={model.rootSubtitle}
                  maxLength={120}
                  placeholder="Ej.: EBA – Ciclo Avanzado"
                  onChange={(e): void => commit({ ...model, rootSubtitle: e.target.value })}
                  className={controlClassName}
                />
              </FormField>
            </div>
          </div>

          {/* 2. Periods and grades */}
          <div className="space-y-3 rounded-xl border border-border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-foreground">
                  2. Periodos / niveles y grados ({model.periods.length} de 4)
                </h4>
                <p className="text-xs text-muted-foreground">Ramas superiores del diagrama con sus grados o etapas.</p>
              </div>
              {canEdit && model.periods.length < 4 && (
                <button
                  type="button"
                  onClick={(): void =>
                    commit({
                      ...model,
                      periods: [
                        ...model.periods,
                        { title: `Periodo ${model.periods.length + 1}`, subtitle: '', grades: ['Primer grado'] },
                      ],
                    })
                  }
                  className="btn-alt h-8 px-3 text-xs"
                >
                  <MorphIcon icon={Plus} size={14} />
                  Agregar periodo
                </button>
              )}
            </div>

            <div className="grid gap-3 lg:grid-cols-2">
              {model.periods.map((period, pIdx) => (
                <div key={pIdx} className="space-y-3 rounded-xl border border-border bg-surface/50 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
                      <Input
                        aria-label={`Periodo ${pIdx + 1}: nombre`}
                        value={period.title}
                        maxLength={80}
                        placeholder="Ej.: Periodo promocional I"
                        onChange={(e): void => updatePeriod(pIdx, { title: e.target.value })}
                        className={controlClassName}
                      />
                      <Input
                        aria-label={`Periodo ${pIdx + 1}: meses o detalle`}
                        value={period.subtitle}
                        maxLength={80}
                        placeholder="Ej.: Marzo – Julio"
                        onChange={(e): void => updatePeriod(pIdx, { subtitle: e.target.value })}
                        className={controlClassName}
                      />
                    </div>
                    {canEdit && (
                      <div className="flex shrink-0 items-center">
                        <SmallIconButton
                          label="Subir periodo"
                          icon={ArrowUp}
                          disabled={pIdx === 0}
                          onClick={(): void => commit({ ...model, periods: moveItem(model.periods, pIdx, pIdx - 1) })}
                        />
                        <SmallIconButton
                          label="Bajar periodo"
                          icon={ArrowDown}
                          disabled={pIdx === model.periods.length - 1}
                          onClick={(): void => commit({ ...model, periods: moveItem(model.periods, pIdx, pIdx + 1) })}
                        />
                        <SmallIconButton
                          label="Quitar periodo"
                          icon={Trash2}
                          danger
                          onClick={(): void =>
                            commit({ ...model, periods: model.periods.filter((_, j) => j !== pIdx) })
                          }
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <span className="block text-xs font-medium text-muted-foreground">Grados / etapas</span>
                    <div className="flex flex-wrap gap-2">
                      {period.grades.map((grade, gIdx) => (
                        <div key={gIdx} className="flex items-center gap-1 rounded-lg border border-border bg-background px-2 py-1">
                          <input
                            aria-label={`Periodo ${pIdx + 1}, grado ${gIdx + 1}`}
                            value={grade}
                            maxLength={40}
                            onChange={(e): void =>
                              updatePeriod(pIdx, {
                                grades: period.grades.map((g, j) => (j === gIdx ? e.target.value : g)),
                              })
                            }
                            className="w-28 bg-transparent text-xs font-medium text-foreground focus:outline-none"
                          />
                          {canEdit && (
                            <button
                              type="button"
                              aria-label={`Quitar grado ${grade}`}
                              onClick={(): void =>
                                updatePeriod(pIdx, {
                                  grades: period.grades.filter((_, j) => j !== gIdx),
                                })
                              }
                              className="text-muted-foreground hover:text-destructive"
                            >
                              <MorphIcon icon={X} size={13} />
                            </button>
                          )}
                        </div>
                      ))}
                      {canEdit && period.grades.length < 8 && (
                        <button
                          type="button"
                          onClick={(): void =>
                            updatePeriod(pIdx, {
                              grades: [...period.grades, `${period.grades.length + 1}.° grado`],
                            })
                          }
                          className="inline-flex h-7 items-center gap-1 rounded-lg border border-dashed border-border px-2.5 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground"
                        >
                          <MorphIcon icon={Plus} size={12} />
                          Grado
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Curriculum fields / areas */}
          <div className="space-y-3 rounded-xl border border-border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-foreground">
                  3. Organización curricular ({model.fields.length} de 4)
                </h4>
                <p className="text-xs text-muted-foreground">Campos del conocimiento o grupos de áreas curriculares.</p>
              </div>
              {canEdit && model.fields.length < 4 && (
                <button
                  type="button"
                  onClick={(): void =>
                    commit({
                      ...model,
                      fields: [
                        ...model.fields,
                        { kind: 'field_general', title: 'Nuevo campo', areas: ['Área curricular'] },
                      ],
                    })
                  }
                  className="btn-alt h-8 px-3 text-xs"
                >
                  <MorphIcon icon={Plus} size={14} />
                  Agregar campo
                </button>
              )}
            </div>

            <FormField id="arch-curriculum-heading" label="Etiqueta conectora">
              <Input
                id="arch-curriculum-heading"
                value={model.curriculumHeading}
                maxLength={80}
                placeholder="Ej.: Organización curricular por grado"
                onChange={(e): void => commit({ ...model, curriculumHeading: e.target.value })}
                className={controlClassName}
              />
            </FormField>

            <div className="grid gap-3 lg:grid-cols-2">
              {model.fields.map((field, fIdx) => (
                <div key={fIdx} className="space-y-3 rounded-xl border border-border bg-surface/50 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-[10.5rem_1fr]">
                      <select
                        aria-label={`Campo ${fIdx + 1}: estilo`}
                        value={field.kind}
                        onChange={(e): void =>
                          updateField(fIdx, { kind: e.target.value as StructureFieldKind })
                        }
                        className={cn(controlClassName, 'h-10 rounded-md border border-input bg-background px-2 text-xs')}
                      >
                        {STRUCTURE_FIELD_KINDS.map((opt) => (
                          <option key={opt.key} value={opt.key}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <Input
                        aria-label={`Campo ${fIdx + 1}: título`}
                        value={field.title}
                        maxLength={80}
                        placeholder="Ej.: Campo del conocimiento: Ciencias"
                        onChange={(e): void => updateField(fIdx, { title: e.target.value })}
                        className={controlClassName}
                      />
                    </div>
                    {canEdit && (
                      <div className="flex shrink-0 items-center">
                        <SmallIconButton
                          label="Subir campo"
                          icon={ArrowUp}
                          disabled={fIdx === 0}
                          onClick={(): void => commit({ ...model, fields: moveItem(model.fields, fIdx, fIdx - 1) })}
                        />
                        <SmallIconButton
                          label="Bajar campo"
                          icon={ArrowDown}
                          disabled={fIdx === model.fields.length - 1}
                          onClick={(): void => commit({ ...model, fields: moveItem(model.fields, fIdx, fIdx + 1) })}
                        />
                        <SmallIconButton
                          label="Quitar campo"
                          icon={Trash2}
                          danger
                          onClick={(): void =>
                            commit({ ...model, fields: model.fields.filter((_, j) => j !== fIdx) })
                          }
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <span className="block text-xs font-medium text-muted-foreground">Áreas / cursos</span>
                    <div className="space-y-1.5">
                      {field.areas.map((area, aIdx) => (
                        <div key={aIdx} className="flex items-center gap-1.5">
                          <Input
                            aria-label={`Campo ${fIdx + 1}, área ${aIdx + 1}`}
                            value={area}
                            maxLength={80}
                            onChange={(e): void =>
                              updateField(fIdx, {
                                areas: field.areas.map((a, j) => (j === aIdx ? e.target.value : a)),
                              })
                            }
                            className={cn(controlClassName, 'h-8 text-xs')}
                          />
                          {canEdit && (
                            <SmallIconButton
                              label={`Quitar área ${area}`}
                              icon={X}
                              danger
                              onClick={(): void =>
                                updateField(fIdx, {
                                  areas: field.areas.filter((_, j) => j !== aIdx),
                                })
                              }
                            />
                          )}
                        </div>
                      ))}
                    </div>
                    {canEdit && field.areas.length < 10 && (
                      <button
                        type="button"
                        onClick={(): void => updateField(fIdx, { areas: [...field.areas, ''] })}
                        className="inline-flex h-7 items-center gap-1 rounded-lg border border-dashed border-border px-2.5 text-xs text-muted-foreground hover:bg-secondary hover:text-foreground"
                      >
                        <MorphIcon icon={Plus} size={12} />
                        Agregar área
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Learning units and components */}
          <div className="space-y-3 rounded-xl border border-border p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-3">
                <Switch
                  checked={model.showUnits}
                  disabled={!canEdit}
                  onCheckedChange={(checked): void => commit({ ...model, showUnits: checked })}
                />
                <span>
                  <span className="block text-sm font-semibold text-foreground">
                    4. Unidades de aprendizaje y componentes
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    Nivel inferior del diagrama con los componentes dentro de cada unidad.
                  </span>
                </span>
              </label>
              {model.showUnits && canEdit && model.components.length < 6 && (
                <button
                  type="button"
                  onClick={(): void =>
                    commit({
                      ...model,
                      components: [
                        ...model.components,
                        { kind: 'component_material', title: 'Nuevo componente', detail: '' },
                      ],
                    })
                  }
                  className="btn-alt h-8 px-3 text-xs"
                >
                  <MorphIcon icon={Plus} size={14} />
                  Agregar componente
                </button>
              )}
            </div>

            {model.showUnits && (
              <div className="space-y-4 pt-2">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <FormField id="arch-unit-heading" label="Etiqueta conectora">
                    <Input
                      id="arch-unit-heading"
                      value={model.unitHeading}
                      maxLength={80}
                      onChange={(e): void => commit({ ...model, unitHeading: e.target.value })}
                      className={controlClassName}
                    />
                  </FormField>
                  <FormField id="arch-unit-title" label="Título de unidades">
                    <Input
                      id="arch-unit-title"
                      value={model.unitTitle}
                      maxLength={80}
                      onChange={(e): void => commit({ ...model, unitTitle: e.target.value })}
                      className={controlClassName}
                    />
                  </FormField>
                  <FormField id="arch-unit-subtitle" label="Subtítulo de unidades">
                    <Input
                      id="arch-unit-subtitle"
                      value={model.unitSubtitle}
                      maxLength={80}
                      onChange={(e): void => commit({ ...model, unitSubtitle: e.target.value })}
                      className={controlClassName}
                    />
                  </FormField>
                  <FormField id="arch-comp-heading" label="Título de componentes">
                    <Input
                      id="arch-comp-heading"
                      value={model.componentsHeading}
                      maxLength={80}
                      onChange={(e): void => commit({ ...model, componentsHeading: e.target.value })}
                      className={controlClassName}
                    />
                  </FormField>
                </div>

                <div className="space-y-2">
                  {model.components.map((comp, cIdx) => (
                    <div key={cIdx} className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-surface/50 p-2.5">
                      <select
                        aria-label={`Componente ${cIdx + 1}: ícono`}
                        value={comp.kind}
                        onChange={(e): void =>
                          updateComponent(cIdx, { kind: e.target.value as StructureComponentKind })
                        }
                        className={cn(controlClassName, 'h-9 w-full rounded-md border border-input bg-background px-2 text-xs sm:w-48')}
                      >
                        {STRUCTURE_COMPONENT_KINDS.map((opt) => (
                          <option key={opt.key} value={opt.key}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <Input
                        aria-label={`Componente ${cIdx + 1}: nombre`}
                        value={comp.title}
                        maxLength={80}
                        placeholder="Ej.: Evaluaciones"
                        onChange={(e): void => updateComponent(cIdx, { title: e.target.value })}
                        className={cn(controlClassName, 'h-9 min-w-40 flex-1 text-xs')}
                      />
                      <Input
                        aria-label={`Componente ${cIdx + 1}: detalle`}
                        value={comp.detail}
                        maxLength={120}
                        placeholder="Ej.: (actividades, cuestionarios y evidencias)"
                        onChange={(e): void => updateComponent(cIdx, { detail: e.target.value })}
                        className={cn(controlClassName, 'h-9 min-w-48 flex-1 text-xs')}
                      />
                      {canEdit && (
                        <div className="flex shrink-0 items-center">
                          <SmallIconButton
                            label="Subir componente"
                            icon={ArrowUp}
                            disabled={cIdx === 0}
                            onClick={(): void =>
                              commit({ ...model, components: moveItem(model.components, cIdx, cIdx - 1) })
                            }
                          />
                          <SmallIconButton
                            label="Bajar componente"
                            icon={ArrowDown}
                            disabled={cIdx === model.components.length - 1}
                            onClick={(): void =>
                              commit({ ...model, components: moveItem(model.components, cIdx, cIdx + 1) })
                            }
                          />
                          <SmallIconButton
                            label="Quitar componente"
                            icon={Trash2}
                            danger
                            onClick={(): void =>
                              commit({ ...model, components: model.components.filter((_, j) => j !== cIdx) })
                            }
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </fieldset>
      )}
    </div>
  );
};
