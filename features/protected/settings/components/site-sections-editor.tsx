'use client';

import { useState, type JSX } from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2 } from 'lucide';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { MorphIcon } from '@/components/ui/morph-icon';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { controlClassName } from '@/features/protected/academic/components/academic-ui';
import type { InstitutionType } from '@/features/protected/dashboard/types';
import { ATTENTION_MODES, attentionModeLabel, BENEFIT_ICONS, defaultSiteSections, PLATFORM_SCREENS, SITE_SECTION_LIMITS, structureLabel } from '@/lib/site-sections';
import type { SiteSectionContent, SiteSectionItem, SiteSectionKey, SiteSectionsContent, SiteStyle } from '@/lib/types';
import { cn } from '@/lib/utils';

interface EditorProps {
  sections: SiteSectionsContent;
  // The virtual classroom block belongs to the vivid style: its tab only shows there
  style: SiteStyle;
  type: InstitutionType;
  canEdit: boolean;
  errors: Record<string, string>;
  onChange: (next: SiteSectionsContent) => void;
}

const tabs = (type: InstitutionType): Array<{ key: SiteSectionKey; label: string; hint: string }> => [
  { key: 'platform', label: 'Aula virtual', hint: 'Tarjetas con pantallas de ejemplo de la plataforma, con los colores de la institución (hasta cuatro).' },
  { key: 'benefits', label: 'Beneficios', hint: 'Tarjetas con ícono que explican por qué elegir la institución (hasta seis).' },
  { key: 'modalities', label: 'Formas de atención', hint: 'Se muestran las formas de atención del Perfil académico; aquí describes cada una.' },
  { key: 'structure', label: structureLabel[type].title, hint: 'Se llena sola con la estructura académica activa. Aquí solo cambias el título y la descripción.' },
  { key: 'enrollment', label: 'Matrícula', hint: 'Requisitos y pasos (hasta seis), con un botón «Quiero matricularme» que lleva a WhatsApp o al contacto.' },
  { key: 'faq', label: 'Preguntas frecuentes', hint: 'Preguntas con su respuesta, que se abren al hacer clic (hasta doce).' },
  { key: 'cta', label: 'Llamado final', hint: 'La franja de cierre con los botones de WhatsApp e Ingresar.' },
];

const move = <T,>(list: T[], from: number, to: number): T[] => {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [it] = next.splice(from, 1);
  next.splice(to, 0, it);
  return next;
};

const IconButton = ({ label, icon, onClick, disabled, danger }: { label: string; icon: typeof Plus; onClick: () => void; disabled?: boolean; danger?: boolean }): JSX.Element => (
  <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick} className={cn('flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:pointer-events-none disabled:opacity-40', danger && 'hover:text-destructive')}>
    <MorphIcon icon={icon} size={15} />
  </button>
);

// One list of items (benefits, requirements, steps or questions) with add, reorder and remove
const ItemList = ({ label, items, max, canEdit, addLabel, onChange, render, blank }: { label: string; items: SiteSectionItem[]; max: number; canEdit: boolean; addLabel: string; onChange: (items: SiteSectionItem[]) => void; render: (item: SiteSectionItem, update: (patch: Partial<SiteSectionItem>) => void, index: number) => JSX.Element; blank: SiteSectionItem }): JSX.Element => (
  <fieldset className="space-y-3" disabled={!canEdit}>
    <legend className="mb-2 text-sm font-semibold text-foreground">
      {label}{' '}
      <span className="font-normal text-muted-foreground">
        ({items.length} de {max})
      </span>
    </legend>
    {items.map((it, i) => (
      <div key={i} className="flex gap-2 rounded-xl border border-border p-3">
        <div className="min-w-0 flex-1 space-y-2">{render(it, (patch) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x))), i)}</div>
        {canEdit && (
          <div className="flex shrink-0 flex-col">
            <IconButton label="Subir" icon={ArrowUp} disabled={i === 0} onClick={(): void => onChange(move(items, i, i - 1))} />
            <IconButton label="Bajar" icon={ArrowDown} disabled={i === items.length - 1} onClick={(): void => onChange(move(items, i, i + 1))} />
            <IconButton label="Quitar" icon={Trash2} danger onClick={(): void => onChange(items.filter((_, j) => j !== i))} />
          </div>
        )}
      </div>
    ))}
    {canEdit && items.length < max && (
      <button type="button" onClick={(): void => onChange([...items, { ...blank }])} className="btn-alt h-9 px-4 text-sm">
        <MorphIcon icon={Plus} size={15} />
        {addLabel}
      </button>
    )}
  </fieldset>
);

const SectionFields = ({ k, value, type, canEdit, error, onChange }: { k: SiteSectionKey; value: SiteSectionContent; type: InstitutionType; canEdit: boolean; error?: string; onChange: (next: SiteSectionContent) => void }): JSX.Element => {
  const set = (patch: Partial<SiteSectionContent>): void => onChange({ ...value, ...patch });
  const text = (id: string, label: string, v: string, max: number, onValue: (v: string) => void, placeholder = '', hint?: string): JSX.Element => (
    <FormField id={id} label={label} hint={hint}>
      <Input id={id} value={v} maxLength={max} placeholder={placeholder} disabled={!canEdit} onChange={(e): void => onValue(e.target.value)} className={controlClassName} />
    </FormField>
  );
  const area = (label: string, v: string, max: number, onValue: (v: string) => void, placeholder = ''): JSX.Element => <Textarea aria-label={label} value={v} maxLength={max} placeholder={placeholder} disabled={!canEdit} onChange={(e): void => onValue(e.target.value)} rows={2} className={controlClassName} />;
  const requirements = value.items.filter((it) => it.key === 'requirement');
  const steps = value.items.filter((it) => it.key === 'step');

  return (
    <div className="space-y-6">
      <fieldset className="grid gap-4 sm:grid-cols-2" disabled={!canEdit}>
        {text(`sec-${k}-kicker`, 'Etiqueta sobre el título', value.kicker, 60, (v) => set({ kicker: v }), 'Ej.: Matrícula abierta 2027', 'Opcional. Vacía no se muestra.')}
        {text(`sec-${k}-title`, 'Título', value.title, 120, (v) => set({ title: v }), k === 'structure' ? structureLabel[type].title : 'Ej.: Termina tu *secundaria*', 'Usa *asteriscos* para resaltar palabras con los colores de la marca.')}
        <div className="sm:col-span-2">{text(`sec-${k}-subtitle`, 'Descripción', value.subtitle, 300, (v) => set({ subtitle: v }))}</div>
      </fieldset>

      {k === 'platform' && (
        <ItemList
          label="Tarjetas"
          items={value.items}
          max={SITE_SECTION_LIMITS.platform}
          canEdit={canEdit}
          addLabel="Agregar tarjeta"
          blank={{ key: 'class', title: '', text: '' }}
          onChange={(items): void => set({ items })}
          render={(it, update, i): JSX.Element => (
            <>
              <div className="grid gap-2 sm:grid-cols-[10rem_1fr]">
                <select aria-label={`Tarjeta ${i + 1}: pantalla`} value={it.key} disabled={!canEdit} onChange={(e): void => update({ key: e.target.value })} className={cn(controlClassName, 'h-10 rounded-md border border-input bg-transparent px-2 text-sm')}>
                  {PLATFORM_SCREENS.map(({ key, label }) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
                <Input aria-label={`Tarjeta ${i + 1}: título`} value={it.title} maxLength={60} placeholder="Ej.: Clases *en vivo*" disabled={!canEdit} onChange={(e): void => update({ title: e.target.value })} className={controlClassName} />
              </div>
              {area(`Tarjeta ${i + 1}: texto`, it.text, 200, (v) => update({ text: v }), 'Una línea que lo explique')}
            </>
          )}
        />
      )}

      {k === 'benefits' && (
        <ItemList
          label="Tarjetas"
          items={value.items}
          max={SITE_SECTION_LIMITS.benefits}
          canEdit={canEdit}
          addLabel="Agregar tarjeta"
          blank={{ key: 'star', title: '', text: '' }}
          onChange={(items): void => set({ items })}
          render={(it, update, i): JSX.Element => (
            <>
              <div className="grid gap-2 sm:grid-cols-[10rem_1fr]">
                <select aria-label={`Tarjeta ${i + 1}: ícono`} value={it.key} disabled={!canEdit} onChange={(e): void => update({ key: e.target.value })} className={cn(controlClassName, 'h-10 rounded-md border border-input bg-transparent px-2 text-sm')}>
                  {BENEFIT_ICONS.map(({ key, label }) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
                <Input aria-label={`Tarjeta ${i + 1}: título`} value={it.title} maxLength={60} placeholder="Ej.: Horarios flexibles" disabled={!canEdit} onChange={(e): void => update({ title: e.target.value })} className={controlClassName} />
              </div>
              {area(`Tarjeta ${i + 1}: texto`, it.text, 200, (v) => update({ text: v }), 'Una línea que lo explique')}
            </>
          )}
        />
      )}

      {k === 'modalities' && (
        <fieldset className="space-y-3" disabled={!canEdit}>
          <legend className="mb-2 text-sm font-semibold text-foreground">Descripción de cada forma de atención</legend>
          {ATTENTION_MODES.map((mode) => {
            const it = value.items.find((x) => x.key === mode) ?? { key: mode, title: '', text: '' };
            const update = (patch: Partial<SiteSectionItem>): void => set({ items: [...value.items.filter((x) => x.key !== mode), { ...it, ...patch }].sort((a, b) => ATTENTION_MODES.indexOf(a.key as never) - ATTENTION_MODES.indexOf(b.key as never)) });
            return (
              <div key={mode} className="space-y-2 rounded-xl border border-border p-3">
                <p className="text-sm font-medium text-foreground">{attentionModeLabel[mode]}</p>
                {area(`${attentionModeLabel[mode]}: descripción`, it.text, 300, (v) => update({ text: v }), 'Cómo funciona en la institución')}
              </div>
            );
          })}
          <p className="text-xs text-muted-foreground">Solo aparecen en la portada las formas de atención marcadas en Estructura académica › Perfil académico.</p>
        </fieldset>
      )}

      {k === 'enrollment' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <ItemList
            label="Requisitos"
            items={requirements}
            max={SITE_SECTION_LIMITS.enrollment - steps.length}
            canEdit={canEdit}
            addLabel="Agregar requisito"
            blank={{ key: 'requirement', title: '', text: '' }}
            onChange={(items): void => set({ items: [...items, ...steps] })}
            render={(it, update, i): JSX.Element => <Input aria-label={`Requisito ${i + 1}`} value={it.title} maxLength={160} placeholder="Ej.: Copia de tu DNI" disabled={!canEdit} onChange={(e): void => update({ title: e.target.value })} className={controlClassName} />}
          />
          <ItemList
            label="Pasos"
            items={steps}
            max={Math.min(SITE_SECTION_LIMITS.steps, SITE_SECTION_LIMITS.enrollment - requirements.length)}
            canEdit={canEdit}
            addLabel="Agregar paso"
            blank={{ key: 'step', title: '', text: '' }}
            onChange={(items): void => set({ items: [...requirements, ...items] })}
            render={(it, update, i): JSX.Element => (
              <>
                <Input aria-label={`Paso ${i + 1}: título`} value={it.title} maxLength={160} placeholder="Ej.: Escríbenos" disabled={!canEdit} onChange={(e): void => update({ title: e.target.value })} className={controlClassName} />
                {area(`Paso ${i + 1}: texto`, it.text, 300, (v) => update({ text: v }), 'Qué hace la persona en este paso')}
              </>
            )}
          />
        </div>
      )}

      {k === 'faq' && (
        <ItemList
          label="Preguntas"
          items={value.items}
          max={SITE_SECTION_LIMITS.faq}
          canEdit={canEdit}
          addLabel="Agregar pregunta"
          blank={{ key: '', title: '', text: '' }}
          onChange={(items): void => set({ items })}
          render={(it, update, i): JSX.Element => (
            <>
              <Input aria-label={`Pregunta ${i + 1}`} value={it.title} maxLength={200} placeholder="Ej.: ¿El certificado tiene validez oficial?" disabled={!canEdit} onChange={(e): void => update({ title: e.target.value })} className={controlClassName} />
              <Textarea aria-label={`Pregunta ${i + 1}: respuesta`} value={it.text} maxLength={1000} placeholder="La respuesta" disabled={!canEdit} onChange={(e): void => update({ text: e.target.value })} rows={3} className={controlClassName} />
            </>
          )}
        />
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
};

// Configuración › Sitio web › Secciones de la portada: one tab per block, each with its switch and its suggested texts
export const SiteSectionsEditor = ({ sections, style, type, canEdit, errors, onChange }: EditorProps): JSX.Element => {
  const list = tabs(type).filter(({ key }) => key !== 'platform' || style === 'vivid');
  const [active, setActive] = useState<SiteSectionKey>('benefits');
  const current = list.find(({ key }) => key === active) ?? list[0];
  const value = sections[current.key];
  const set = (next: SiteSectionContent): void => onChange({ ...sections, [current.key]: next });

  return (
    <div className="space-y-5">
      <div role="tablist" aria-label="Secciones de la portada" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
        {list.map(({ key, label }) => (
          <button key={key} type="button" role="tab" id={`sec-tab-${key}`} aria-selected={key === current.key} aria-controls="sec-panel" onClick={(): void => setActive(key)} className={cn('inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors', key === current.key ? 'bg-brand-soft text-brand' : 'text-muted-foreground hover:bg-secondary hover:text-foreground')}>
            <span aria-hidden="true" className={cn('size-1.5 rounded-full', sections[key].enabled ? 'bg-success' : 'bg-muted-foreground/40')} />
            {label}
            {errors[`sections.${key}`] && <span className="size-1.5 rounded-full bg-destructive" aria-label="con errores" />}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="sec-panel" aria-labelledby={`sec-tab-${current.key}`} className="space-y-6 rounded-xl border border-border p-4 md:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <label className="flex items-start gap-3">
            <Switch checked={value.enabled} disabled={!canEdit} onCheckedChange={(next): void => set({ ...value, enabled: next })} className="mt-1" />
            <span>
              <span className="block text-sm font-semibold text-foreground">Mostrar en la portada</span>
              <span className="block max-w-xl text-sm text-muted-foreground">{current.hint}</span>
            </span>
          </label>
          {canEdit && (
            <button type="button" onClick={(): void => set(defaultSiteSections(type)[current.key])} className="btn-alt h-9 px-4 text-sm">
              <MorphIcon icon={RotateCcw} size={15} />
              Valores por defecto
            </button>
          )}
        </div>
        <SectionFields k={current.key} value={value} type={type} canEdit={canEdit} error={errors[`sections.${current.key}`]} onChange={set} />
      </div>
    </div>
  );
};
