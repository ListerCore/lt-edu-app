'use client';

import { useRef, useState, type JSX, type KeyboardEvent } from 'react';
import { ArrowDown, ArrowUp, FileText, Paintbrush, Plus, RotateCcw, Trash2, Upload } from 'lucide';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { MorphIcon } from '@/components/ui/morph-icon';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { controlClassName } from '@/features/protected/academic/components/academic-ui';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import type { InstitutionType } from '@/features/protected/dashboard/types';
import { siteMediaPath } from '@/lib/brand';
import { isEmptySectionStyle, type SiteBreakpoint } from '@/lib/site-section-styles';
import { ATTENTION_MODES, attentionModeLabel, BENEFIT_ICONS, defaultSiteSections, HTTPS_URL, PLATFORM_SCREENS, SITE_MEDIA_NAME, SITE_SECTION_LIMITS, structureLabel } from '@/lib/site-sections';
import type { SiteConfig, SiteDesignChoice, SiteSectionContent, SiteSectionItem, SiteSectionKey, SiteSectionsContent, SiteSectionStyle, SiteStyle } from '@/lib/types';
import { cn } from '@/lib/utils';
import { SITE_SECTION_IMAGE_TYPES, useSiteSectionImage } from '../hooks/use-site-section-image';
import { GradientMarksHint } from './site-gradient-mark-helper';
import { SiteSectionVisualEditor } from './site-section-visual-editor';
import { SiteStructureArchitectureEditor } from './site-structure-architecture-editor';

interface EditorProps {
  sections: SiteSectionsContent;
  // The virtual classroom block belongs to the vivid style: its tab only shows there
  style: SiteStyle;
  type: InstitutionType;
  canEdit: boolean;
  errors: Record<string, string>;
  onChange: (next: SiteSectionsContent) => void;
  structureVariant?: string;
  onStructureVariantChange?: (variant: string) => void;
  // The platform superadmin also gets each block's Editor visual (design.sectionStyles); dirección never does
  visual?: {
    design: SiteDesignChoice;
    previewSite: (k: SiteSectionKey) => SiteConfig;
    onDesignChange: (next: SiteDesignChoice) => void;
  };
}

type Mode = 'content' | 'visual';

// Optional https image with a small thumbnail; a wrong address is flagged here and again by the API
// Optional image of a block or card: uploaded from the computer (kept by lt-edu-api, the field holds its name) or an
// https address pasted by hand
export const ImageUrlField = ({ id, label, value, canEdit, onChange, hint }: { id: string; label: string; value: string; canEdit: boolean; onChange: (v: string) => void; hint?: string }): JSX.Element => {
  const slug = useInstitutionSlug();
  const input = useRef<HTMLInputElement>(null);
  const { isPending, upload } = useSiteSectionImage();
  const url = value.trim();
  const uploaded = SITE_MEDIA_NAME.test(url);
  const invalid = url !== '' && !uploaded && !HTTPS_URL.test(url);
  const thumb = uploaded ? siteMediaPath(slug, url) : url && !invalid ? url : '';
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <div className="flex items-center gap-2">
        {uploaded ? (
          <span id={id} className="flex h-9 min-w-0 flex-1 items-center rounded-md border border-input bg-secondary/50 px-3 text-sm text-muted-foreground">
            Imagen subida
          </span>
        ) : (
          <Input id={id} type="url" inputMode="url" value={value} maxLength={500} placeholder="https://… o sube una imagen (opcional)" disabled={!canEdit} aria-invalid={invalid} aria-describedby={invalid ? `${id}-error` : undefined} onChange={(e): void => onChange(e.target.value)} className={cn(controlClassName, 'h-9')} />
        )}
        {thumb && (
          // eslint-disable-next-line @next/next/no-img-element -- thumbnail of the uploaded image or the address being typed
          <img src={thumb} alt="" aria-hidden="true" className="size-9 shrink-0 rounded-md border border-border object-cover" />
        )}
        {canEdit && (
          <>
            <input
              ref={input}
              type="file"
              accept={SITE_SECTION_IMAGE_TYPES.join(',')}
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={(e): void => {
                const file = e.target.files?.[0];
                // Cleared so choosing the same file again still fires
                e.target.value = '';
                if (file) upload(file, onChange);
              }}
            />
            <button type="button" className="btn-alt h-9 shrink-0 px-3 text-sm" disabled={isPending} onClick={(): void => input.current?.click()} aria-label={`${uploaded ? 'Cambiar' : 'Subir'} ${label.toLowerCase()}`}>
              <MorphIcon icon={Upload} size={15} />
              {isPending ? 'Subiendo…' : uploaded ? 'Cambiar' : 'Subir'}
            </button>
            {url && (
              <button type="button" className="btn-alt h-9 shrink-0 px-2.5 text-sm text-destructive" disabled={isPending} onClick={(): void => onChange('')} aria-label={`Quitar ${label.toLowerCase()}`} title="Quitar imagen">
                <MorphIcon icon={Trash2} size={15} />
              </button>
            )}
          </>
        )}
      </div>
      {invalid ? (
        <p id={`${id}-error`} className="text-xs text-destructive">
          Sube la imagen o usa una dirección completa que empiece con https://.
        </p>
      ) : (
        hint && <p className="text-[11px] text-muted-foreground">{hint}</p>
      )}
    </div>
  );
};

const tabs = (type: InstitutionType): Array<{ key: SiteSectionKey; label: string; hint: string }> => [
  { key: 'platform', label: 'Aula virtual', hint: 'Tarjetas con pantallas de ejemplo de la plataforma, con los colores de la institución (hasta cuatro).' },
  { key: 'benefits', label: 'Beneficios', hint: 'Tarjetas con ícono que explican por qué elegir la institución (hasta seis).' },
  { key: 'modalities', label: 'Formas de atención', hint: 'Se muestran las formas de atención del Perfil académico; aquí describes cada una.' },
  { key: 'structure', label: structureLabel[type].title, hint: 'Muestra los ciclos o niveles activos automáticamente, o arma el diagrama de arquitectura académica con un clic desde los datos del sistema.' },
  { key: 'enrollment', label: 'Matrícula', hint: 'Requisitos y pasos (hasta seis), con un botón «Quiero matricularme» que lleva a WhatsApp o al contacto.' },
  { key: 'faq', label: 'Preguntas frecuentes', hint: 'Preguntas con su respuesta, que se abren al hacer clic (hasta doce).' },
  { key: 'cta', label: 'Llamado final', hint: 'La franja de cierre con los botones de WhatsApp e Ingresar.' },
];

export const move = <T,>(list: T[], from: number, to: number): T[] => {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [it] = next.splice(from, 1);
  next.splice(to, 0, it);
  return next;
};

export const IconButton = ({ label, icon, onClick, disabled, danger }: { label: string; icon: typeof Plus; onClick: () => void; disabled?: boolean; danger?: boolean }): JSX.Element => (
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

const SectionFields = ({ k, value, type, canEdit, error, structureVariant, onStructureVariantChange, onChange }: { k: SiteSectionKey; value: SiteSectionContent; type: InstitutionType; canEdit: boolean; error?: string; structureVariant?: string; onStructureVariantChange?: (variant: string) => void; onChange: (next: SiteSectionContent) => void }): JSX.Element => {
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
      <p className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs leading-5 text-muted-foreground">
        Escribe entre <strong className="font-semibold text-foreground">*asteriscos*</strong> las palabras que quieras resaltar con los colores de la marca: funciona en títulos, descripciones, tarjetas, requisitos, pasos, preguntas y respuestas. Ej.: Estudia *100 % virtual* con *acompañamiento docente*.
      </p>
      <GradientMarksHint />
      <fieldset className="grid gap-4 sm:grid-cols-2" disabled={!canEdit}>
        {text(`sec-${k}-kicker`, 'Etiqueta sobre el título', value.kicker, 60, (v) => set({ kicker: v }), 'Ej.: Matrícula abierta 2027', 'Opcional. Vacía no se muestra.')}
        {text(`sec-${k}-title`, 'Título', value.title, 120, (v) => set({ title: v }), k === 'structure' ? structureLabel[type].title : 'Ej.: Termina tu *secundaria*', 'Usa *asteriscos* para resaltar palabras con los colores de la marca.')}
        <div className="sm:col-span-2">{text(`sec-${k}-subtitle`, 'Descripción', value.subtitle, 300, (v) => set({ subtitle: v }), 'Ej.: Estudia *a tu ritmo*, desde casa o en el local.')}</div>
        <div className="sm:col-span-2">
          <ImageUrlField id={`sec-${k}-image`} label="Imagen bajo el título" value={value.imageUrl ?? ''} canEdit={canEdit} onChange={(v): void => set({ imageUrl: v })} hint="Opcional. Sube una imagen (se convierte a WebP y se optimiza sin perder calidad) o pega su dirección https." />
        </div>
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
              <ImageUrlField id={`sec-${k}-item-${i}-image`} label={`Tarjeta ${i + 1}: imagen`} value={it.imageUrl ?? ''} canEdit={canEdit} onChange={(v): void => update({ imageUrl: v })} />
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
              <ImageUrlField id={`sec-${k}-item-${i}-image`} label={`Tarjeta ${i + 1}: imagen`} value={it.imageUrl ?? ''} canEdit={canEdit} onChange={(v): void => update({ imageUrl: v })} />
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
                <ImageUrlField id={`sec-${k}-${mode}-image`} label={`${attentionModeLabel[mode]}: imagen`} value={it.imageUrl ?? ''} canEdit={canEdit} onChange={(v): void => update({ imageUrl: v })} />
              </div>
            );
          })}
          <p className="text-xs text-muted-foreground">Solo aparecen en la portada las formas de atención marcadas en Estructura académica › Perfil académico.</p>
        </fieldset>
      )}

      {k === 'structure' && (
        <SiteStructureArchitectureEditor
          items={value.items}
          type={type}
          variant={structureVariant ?? 'timeline'}
          canEdit={canEdit}
          onChange={(items): void => set({ items })}
          onVariantChange={onStructureVariantChange}
        />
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
                <ImageUrlField id={`sec-${k}-step-${i}-image`} label={`Paso ${i + 1}: imagen`} value={it.imageUrl ?? ''} canEdit={canEdit} onChange={(v): void => update({ imageUrl: v })} />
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
              <Textarea aria-label={`Pregunta ${i + 1}: respuesta`} value={it.text} maxLength={1000} placeholder="La respuesta. Ej.: Sí, el certificado es *oficial* y lo emite el *Minedu*." disabled={!canEdit} onChange={(e): void => update({ text: e.target.value })} rows={3} className={controlClassName} />
            </>
          )}
        />
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
};

// Configuración › Sitio web › Secciones de la portada: one tab per block, each with its switch and its suggested texts
export const SiteSectionsEditor = ({ sections, style, type, canEdit, errors, onChange, structureVariant, onStructureVariantChange, visual }: EditorProps): JSX.Element => {
  const list = tabs(type).filter(({ key }) => key !== 'platform' || style === 'vivid');
  const [active, setActive] = useState<SiteSectionKey>('benefits');
  // Content or Editor visual: kept when moving between blocks, and the form keeps every value meanwhile
  const [mode, setMode] = useState<Mode>('content');
  const [viewport, setViewport] = useState<SiteBreakpoint>('desktop');
  const current = list.find(({ key }) => key === active) ?? list[0];
  const value = sections[current.key];
  const set = (next: SiteSectionContent): void => onChange({ ...sections, [current.key]: next });
  const shownMode: Mode = visual ? mode : 'content';
  const setStyle = (next: SiteSectionStyle | undefined): void => {
    if (!visual) return;
    const styles = { ...visual.design.sectionStyles };
    if (!next || isEmptySectionStyle(next)) delete styles[current.key];
    else styles[current.key] = next;
    visual.onDesignChange({ ...visual.design, sectionStyles: styles });
  };
  const modes: Array<{ key: Mode; label: string; icon: typeof Plus }> = [
    { key: 'content', label: 'Contenido', icon: FileText },
    { key: 'visual', label: 'Editor visual', icon: Paintbrush },
  ];
  const onModeKey = (e: KeyboardEvent<HTMLButtonElement>): void => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next: Mode = mode === 'content' ? 'visual' : 'content';
    setMode(next);
    document.getElementById(`sec-mode-${next}`)?.focus();
  };
  const styleError = errors[`design.sectionStyles.${current.key}`] ?? errors['design.sectionStyles'];

  return (
    <div className="space-y-5">
      <div role="tablist" aria-label="Secciones de la portada" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
        {list.map(({ key, label }) => (
          <button key={key} type="button" role="tab" id={`sec-tab-${key}`} aria-selected={key === current.key} aria-controls="sec-panel" onClick={(): void => setActive(key)} className={cn('inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors', key === current.key ? 'bg-brand-soft text-brand' : 'text-muted-foreground hover:bg-secondary hover:text-foreground')}>
            {/* Every mark follows the brand palette: a filled dot for a block that is shown, an empty ring for a hidden one,
                and a brush for a block with its own design */}
            <span title={sections[key].enabled ? 'Visible en el sitio' : 'Oculta'} className={cn('size-2 rounded-full border', sections[key].enabled ? 'border-current bg-current' : 'border-muted-foreground/50')}>
              <span className="sr-only">{sections[key].enabled ? 'Visible' : 'Oculta'}</span>
            </span>
            {label}
            {visual?.design.sectionStyles[key] && (
              <span title="Con diseño propio" className="inline-flex">
                <MorphIcon icon={Paintbrush} size={13} />
                <span className="sr-only">con diseño propio</span>
              </span>
            )}
            {(errors[`sections.${key}`] || errors[`design.sectionStyles.${key}`]) && <span className="size-1.5 rounded-full bg-destructive" aria-label="con errores" />}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="sec-panel" aria-labelledby={`sec-tab-${current.key}`} className="space-y-6 rounded-xl border border-border p-4 md:p-5">
        {visual && (
          <div role="tablist" aria-label={`Apartados de ${current.label}`} className="flex gap-1 rounded-lg bg-secondary p-1 sm:w-fit">
            {modes.map(({ key, label, icon }) => (
              <button
                key={key}
                type="button"
                role="tab"
                id={`sec-mode-${key}`}
                aria-selected={shownMode === key}
                aria-controls={`sec-mode-panel-${key}`}
                tabIndex={shownMode === key ? 0 : -1}
                onClick={(): void => setMode(key)}
                onKeyDown={onModeKey}
                className={cn('inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition-colors sm:flex-none', shownMode === key ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground')}
              >
                <MorphIcon icon={icon} size={15} />
                {label}
                {key === 'content' && errors[`sections.${current.key}`] && <span className="size-1.5 rounded-full bg-destructive" aria-label="con errores" />}
                {key === 'visual' && styleError && <span className="size-1.5 rounded-full bg-destructive" aria-label="con errores" />}
              </button>
            ))}
          </div>
        )}

        {visual && shownMode === 'visual' ? (
          <div role="tabpanel" id="sec-mode-panel-visual" aria-labelledby="sec-mode-visual">
            <SiteSectionVisualEditor
              k={current.key}
              label={current.label}
              value={visual.design.sectionStyles[current.key]}
              variant={visual.design.variants[current.key]}
              previewSite={visual.previewSite(current.key)}
              viewport={viewport}
              canEdit={canEdit}
              error={styleError}
              onChange={setStyle}
              onVariantChange={(v): void => visual.onDesignChange({ ...visual.design, variants: { ...visual.design.variants, [current.key]: v } })}
              onViewportChange={setViewport}
            />
          </div>
        ) : (
        <div role={visual ? 'tabpanel' : undefined} id={visual ? 'sec-mode-panel-content' : undefined} aria-labelledby={visual ? 'sec-mode-content' : undefined} className="space-y-6">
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
        <SectionFields
          k={current.key}
          value={value}
          type={type}
          canEdit={canEdit}
          error={errors[`sections.${current.key}`]}
          structureVariant={structureVariant ?? visual?.design.variants.structure}
          onStructureVariantChange={onStructureVariantChange}
          onChange={set}
        />
        </div>
        )}
      </div>
    </div>
  );
};
