'use client';

import { useMemo, useState, type JSX } from 'react';
import { ArrowLeft, ArrowRight, BookmarkPlus, Check, Eye, Library, RefreshCw, Save, Search, Trash2, Wand2, X } from 'lucide';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { MorphIcon } from '@/components/ui/morph-icon';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import { controlClassName } from '@/features/protected/academic/components/academic-ui';
import type { InstitutionType } from '@/features/protected/dashboard/types';
import { cn } from '@/lib/utils';
import { siteTemplateValuesOf, useSiteTemplates } from '../hooks/use-site-templates';
import { uploadedImageCountOf } from '../lib/site-template';
import { lookChangesOf, lookChipsOf, matchesTemplateSearch, type LookChange } from '../lib/site-template-look';
import { SiteTemplateThumbnail } from './site-template-thumbnail';
import type { SiteTemplate, SiteTemplateValues, SiteValues } from '../types';

const NAME_MAX = 80;
const DESCRIPTION_MAX = 240;
// What applying a template never touches: it belongs to the institution
const KEPT = ['Nombre', 'Logo', 'Contacto', 'Redes sociales', 'Imagen o video de portada'];

// "2026-12-11T15:04:05Z" → "11 dic. 2026, 10:04" in the viewer's time zone; empty when unknown
const formatWhen = (iso: string): string => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString('es-PE', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

const Chips = ({ items, className }: { items: string[]; className?: string }): JSX.Element => (
  <ul className={cn('flex flex-wrap gap-1', className)}>
    {items.map((c) => (
      <li key={c} className="rounded-full border border-border bg-secondary/60 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
        {c}
      </li>
    ))}
  </ul>
);

// Confirmation before an action that rewrites or deletes a stored template
const ConfirmButton = ({ label, icon, title, description, confirm, destructive, disabled, onConfirm }: { label: string; icon: Parameters<typeof MorphIcon>[0]['icon']; title: string; description: string; confirm: string; destructive?: boolean; disabled?: boolean; onConfirm: () => void }): JSX.Element => (
  <AlertDialog>
    <AlertDialogTrigger render={<button type="button" disabled={disabled} className={destructive ? 'inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-destructive hover:bg-destructive/10 disabled:opacity-50' : 'btn-alt h-8 px-2.5 text-xs disabled:opacity-50'} />}>
      <MorphIcon icon={icon} size={13} />
      {label}
    </AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        <AlertDialogDescription>{description}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Cancelar</AlertDialogCancel>
        <AlertDialogAction variant={destructive ? 'destructive' : 'default'} onClick={onConfirm}>
          {confirm}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);

// Two drawings over each other with a handle: left of it the design now, right of it the template
const BeforeAfter = ({ before, after, type, afterName }: { before: SiteTemplateValues; after: SiteTemplateValues; type: InstitutionType; afterName: string }): JSX.Element => {
  const [split, setSplit] = useState(50);
  return (
    <figure className="space-y-2">
      <div className="relative">
        <SiteTemplateThumbnail look={after} type={type} size="lg" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
          <SiteTemplateThumbnail look={before} type={type} size="lg" />
        </div>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.25)]" style={{ left: `${split}%` }}>
          <span className="absolute top-1/2 left-1/2 flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-md">
            <MorphIcon icon={ArrowLeft} size={10} />
            <MorphIcon icon={ArrowRight} size={10} />
          </span>
        </div>
        <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white">Ahora</span>
        <span className="absolute right-2 bottom-2 max-w-[45%] truncate rounded-full bg-brand px-2 py-0.5 text-[10px] font-semibold text-white">{afterName}</span>
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          aria-label="Comparar el diseño actual con la plantilla"
          aria-valuetext={`${split} % del diseño actual`}
          onChange={(e): void => setSplit(Number(e.target.value))}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      <figcaption className="flex items-center justify-between text-[11px] text-muted-foreground">
        <button type="button" className="underline-offset-4 hover:underline" onClick={(): void => setSplit(100)}>
          Ver solo el actual
        </button>
        <span>Arrastra para comparar</span>
        <button type="button" className="underline-offset-4 hover:underline" onClick={(): void => setSplit(0)}>
          Ver solo la plantilla
        </button>
      </figcaption>
    </figure>
  );
};

const Swatch = ({ color }: { color: string }): JSX.Element => <span className="inline-block size-4 shrink-0 rounded-full border border-black/10 align-middle shadow-sm" style={{ backgroundColor: color }} />;

// One "before → after" line of what applying the template changes
const ChangeRow = ({ change }: { change: LookChange }): JSX.Element => (
  <li className="grid grid-cols-[7.5rem_1fr] gap-2 py-2 text-xs">
    <span className="font-medium text-muted-foreground">{change.label}</span>
    <span className="flex min-w-0 flex-wrap items-center gap-1.5">
      {change.color && <Swatch color={change.before} />}
      <span className="min-w-0 break-words text-muted-foreground line-through decoration-muted-foreground/50">{change.before || '—'}</span>
      <MorphIcon icon={ArrowRight} size={12} className="shrink-0 text-brand" />
      {change.color && <Swatch color={change.after} />}
      <span className="min-w-0 font-semibold break-words text-foreground">{change.after || '—'}</span>
    </span>
  </li>
);

// One template of the library: its drawing, name and what it brings; the whole card opens it to compare and apply
const TemplateCard = ({ template, look, type, highlight, onOpen }: { template: SiteTemplate; look: SiteTemplateValues | null; type: InstitutionType; highlight: boolean; onOpen: () => void }): JSX.Element => {
  const when = formatWhen(template.updatedAt);
  return (
    <li className={cn('group relative rounded-xl border bg-background p-2.5 transition-all hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-md', highlight ? 'border-brand ring-2 ring-brand/30' : 'border-border')}>
      <div className="relative overflow-hidden rounded-lg">
        {look ? <SiteTemplateThumbnail look={look} type={type} className="transition-transform duration-300 group-hover:scale-[1.03]" /> : <div className="aspect-[16/10] rounded-lg bg-secondary" />}
        <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all group-hover:bg-black/35 group-hover:opacity-100">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-background px-3 py-1.5 text-xs font-semibold text-foreground shadow">
            <MorphIcon icon={Eye} size={13} />
            Ver y comparar
          </span>
        </span>
        {highlight && <span className="absolute top-2 left-2 rounded-full bg-brand px-2 py-0.5 text-[10px] font-semibold text-white">Recién guardada</span>}
      </div>
      <div className="px-0.5 pt-2.5">
        <button type="button" onClick={onOpen} className="text-left text-sm font-semibold text-foreground after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none group-focus-within:after:ring-2 group-focus-within:after:ring-brand">
          {template.name}
        </button>
        {template.description && <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-muted-foreground">{template.description}</p>}
        {look && <Chips items={lookChipsOf(look)} className="mt-2" />}
        {(template.updatedByName || when) && <p className="mt-2 text-[10px] text-muted-foreground">{[template.updatedByName, when].filter(Boolean).join(' · ')}</p>}
      </div>
    </li>
  );
};

const SkeletonCards = (): JSX.Element => (
  <ul className="grid gap-3 sm:grid-cols-2" aria-busy="true" aria-label="Cargando plantillas">
    {[0, 1, 2, 3].map((i) => (
      <li key={i} className="space-y-2 rounded-xl border border-border p-2.5">
        <div className="aspect-[16/10] animate-pulse rounded-lg bg-secondary" />
        <div className="h-3 w-2/3 animate-pulse rounded bg-secondary" />
        <div className="h-2.5 w-1/2 animate-pulse rounded bg-secondary" />
      </li>
    ))}
  </ul>
);

// Configuración › Sitio web › Plantillas: our own library of site designs, drawn as small sites. A card opens a
// before/after comparison and the list of what changes; «Aplicar» fills the form, which «Guardar sitio web» publishes
// as usual. «Guardar como plantilla» keeps the design being edited (even unsaved). Only the platform (canDesign) sees
// it; the list loads when the panel opens
export const SiteTemplatesSheet = ({ values, type, onApply }: { values: SiteValues; type: InstitutionType; onApply: (next: SiteTemplateValues, name: string) => void }): JSX.Element => {
  const [open, setOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [nameError, setNameError] = useState<string | undefined>();
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [justSavedId, setJustSavedId] = useState<string | null>(null);
  const { templates, isLoading, error, reload, save, remove, busyId } = useSiteTemplates(open, values);
  // Uploaded images the template would leave out (they belong to this institution's folder)
  const uploadedImages = open ? uploadedImageCountOf(values) : 0;

  // Every template read as form values once, for its drawing, chips, search and comparison
  const looks = useMemo(() => new Map(templates.map((t) => [t.id, siteTemplateValuesOf(t, type)])), [templates, type]);
  const visible = templates.filter((t) => matchesTemplateSearch(query, [t.name, t.description, ...(looks.get(t.id) ? lookChipsOf(looks.get(t.id) as SiteTemplateValues) : [])]));
  const selected = templates.find((t) => t.id === selectedId) ?? null;
  const selectedLook = selected ? (looks.get(selected.id) ?? null) : null;
  const changes = selectedLook ? lookChangesOf(values, selectedLook, type) : [];

  const onOpenChange = (next: boolean): void => {
    setOpen(next);
    if (!next) {
      setSelectedId(null);
      setFormOpen(false);
    }
  };

  // Saves the current design as a new template; the name is required. The new card is marked for a moment
  const saveNew = async (): Promise<void> => {
    if (!name.trim()) {
      setNameError('Escribe un nombre para la plantilla.');
      return;
    }
    setNameError(undefined);
    const saved = await save({ name, description });
    if (saved) {
      setName('');
      setDescription('');
      setFormOpen(false);
      setQuery('');
      setJustSavedId(saved.id);
    }
  };

  // Turns the template into form values and closes the panel, so the preview shows the result at once
  const apply = (template: SiteTemplate): void => {
    const next = looks.get(template.id);
    if (!next) return;
    onApply(next, template.name);
    onOpenChange(false);
  };

  const deleteSelected = async (template: SiteTemplate): Promise<void> => {
    if (await remove(template.id)) setSelectedId(null);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger render={<button type="button" className="btn-alt bg-background shadow-sm" />}>
        <MorphIcon icon={Library} size={14} />
        Plantillas
      </SheetTrigger>
      <SheetContent side="right" className="w-full gap-0 overflow-y-auto sm:max-w-2xl">
        <SheetHeader className="border-b border-border">
          <SheetTitle className="flex items-center gap-2">
            <MorphIcon icon={Library} size={16} />
            Plantillas del sitio web
          </SheetTitle>
          <SheetDescription>Diseños guardados para reutilizarlos en cualquier institución. Elige uno, compáralo con el actual y aplícalo.</SheetDescription>
        </SheetHeader>

        {selected ? (
          <section aria-labelledby="site-template-detail" className="flex min-h-0 flex-1 flex-col">
            <div className="space-y-5 p-4">
              <button type="button" onClick={(): void => setSelectedId(null)} className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
                <MorphIcon icon={ArrowLeft} size={13} />
                Todas las plantillas
              </button>
              <div>
                <h3 id="site-template-detail" className="text-lg font-semibold text-foreground">
                  {selected.name}
                </h3>
                {selected.description && <p className="mt-1 text-sm leading-6 text-muted-foreground">{selected.description}</p>}
                {selectedLook && <Chips items={lookChipsOf(selectedLook)} className="mt-2" />}
              </div>

              {selectedLook ? <BeforeAfter before={values} after={selectedLook} type={type} afterName={selected.name} /> : <p className="text-sm text-destructive">Esta plantilla no tiene diseño guardado.</p>}

              <div className="rounded-xl border border-border">
                <h4 className="flex items-center gap-2 border-b border-border px-3 py-2 text-xs font-semibold text-foreground">
                  <MorphIcon icon={Wand2} size={13} className="text-brand" />
                  Qué cambia en tu formulario
                  {changes.length > 0 && <span className="ml-auto rounded-full bg-brand-soft px-2 py-0.5 text-[10px] text-brand">{changes.length}</span>}
                </h4>
                {changes.length > 0 ? (
                  <ul className="divide-y divide-border px-3">
                    {changes.map((c) => (
                      <ChangeRow key={c.label} change={c} />
                    ))}
                  </ul>
                ) : (
                  <p className="px-3 py-3 text-xs text-muted-foreground">Tus colores, portada y bloques ya coinciden con esta plantilla. Aplicarla igual copia sus textos, avisos y apariencia.</p>
                )}
              </div>

              <div>
                <h4 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <MorphIcon icon={Check} size={13} className="text-emerald-600" />
                  Se mantiene de la institución
                </h4>
                <Chips items={KEPT} />
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
                <span className="text-[11px] text-muted-foreground">{[selected.updatedByName, formatWhen(selected.updatedAt)].filter(Boolean).join(' · ')}</span>
                <span className="ml-auto flex gap-1">
                  <ConfirmButton label="Reemplazar con el diseño actual" icon={RefreshCw} title={`¿Reemplazar «${selected.name}» con el diseño actual?`} description="La plantilla guarda el diseño que tienes ahora en el formulario, aunque aún no lo hayas publicado. Su versión anterior se pierde." confirm="Reemplazar plantilla" disabled={busyId === selected.id} onConfirm={(): void => void save({ name: selected.name, description: selected.description }, selected.id)} />
                  <ConfirmButton label="Eliminar" icon={Trash2} title={`¿Eliminar «${selected.name}»?`} description="La plantilla deja de estar disponible. Los sitios que ya la aplicaron conservan su diseño." confirm="Eliminar plantilla" destructive disabled={busyId === selected.id} onConfirm={(): void => void deleteSelected(selected)} />
                </span>
              </div>
            </div>

            <div className="sticky bottom-0 mt-auto flex gap-2 border-t border-border bg-background/95 p-4 backdrop-blur">
              <button type="button" className="btn-alt" onClick={(): void => setSelectedId(null)}>
                Cancelar
              </button>
              <button type="button" className="btn-brand flex-1 justify-center" disabled={!selectedLook || busyId === selected.id} onClick={(): void => apply(selected)}>
                <MorphIcon icon={Wand2} size={14} />
                Aplicar al formulario
              </button>
            </div>
          </section>
        ) : (
          <>
            <section aria-labelledby="site-template-current" className="border-b border-border bg-secondary/30 p-4">
              <div className="grid gap-4 sm:grid-cols-[14rem_1fr]">
                <SiteTemplateThumbnail look={values} type={type} />
                <div className="flex min-w-0 flex-col gap-2">
                  <h3 id="site-template-current" className="text-sm font-semibold text-foreground">
                    Tu diseño actual
                  </h3>
                  <Chips items={lookChipsOf(values)} />
                  <p className="text-xs leading-5 text-muted-foreground">Así se ve lo que tienes ahora en el formulario, aunque no esté publicado.</p>
                  {!formOpen && (
                    <button type="button" className="btn-brand mt-auto self-start" onClick={(): void => setFormOpen(true)}>
                      <MorphIcon icon={BookmarkPlus} size={14} />
                      Guardar como plantilla
                    </button>
                  )}
                </div>
              </div>

              {formOpen && (
                <div className="mt-4 space-y-3 rounded-xl border border-border bg-background p-4">
                  <FormField id="site-template-name" label="Nombre" error={nameError}>
                    <Input
                      id="site-template-name"
                      autoFocus
                      value={name}
                      maxLength={NAME_MAX}
                      placeholder="Ej.: CEBA vistoso azul"
                      aria-invalid={Boolean(nameError)}
                      onChange={(e): void => setName(e.target.value)}
                      // The panel is outside the site form, so Enter saves the template here and never publishes the site
                      onKeyDown={(e): void => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          void saveNew();
                        }
                      }}
                      className={controlClassName}
                    />
                  </FormField>
                  <FormField id="site-template-description" label="Nota (opcional)" hint={`${description.length}/${DESCRIPTION_MAX}`}>
                    <Textarea id="site-template-description" value={description} maxLength={DESCRIPTION_MAX} rows={2} placeholder="Para qué tipo de institución sirve, qué la distingue…" onChange={(e): void => setDescription(e.target.value)} className={controlClassName} />
                  </FormField>
                  <p className="text-xs leading-5 text-muted-foreground">Guarda los colores, la portada, las secciones, la página Nosotros, los avisos y la apariencia. No guarda el nombre, el logo, el contacto, las redes ni las imágenes subidas al servidor (las direcciones https sí).</p>
                  {uploadedImages > 0 && (
                    <p className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs leading-5 text-amber-900 dark:text-amber-200">
                      Este diseño usa {uploadedImages === 1 ? '1 imagen subida' : `${uploadedImages} imágenes subidas`} al servidor que no se guardará{uploadedImages === 1 ? '' : 'n'} en la plantilla. Si las quieres en la plantilla, usa su dirección https (Cloudinary).
                    </p>
                  )}
                  <div className="flex gap-2">
                    <button type="button" className="btn-alt" onClick={(): void => setFormOpen(false)}>
                      Cancelar
                    </button>
                    <button type="button" className="btn-brand flex-1 justify-center" disabled={busyId === ''} onClick={(): void => void saveNew()}>
                      <MorphIcon icon={Save} size={14} />
                      {busyId === '' ? 'Guardando…' : 'Guardar plantilla'}
                    </button>
                  </div>
                </div>
              )}
            </section>

            <section aria-labelledby="site-template-list" className="space-y-3 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <h3 id="site-template-list" className="text-sm font-semibold text-foreground">
                  Biblioteca{templates.length > 0 && ` (${templates.length})`}
                </h3>
                {templates.length > 0 && (
                  <label className="relative ml-auto w-full sm:w-60">
                    <span className="sr-only">Buscar plantillas</span>
                    <MorphIcon icon={Search} size={13} className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted-foreground" />
                    <Input type="search" value={query} placeholder="Buscar por nombre, estilo, portada…" onChange={(e): void => setQuery(e.target.value)} className={cn(controlClassName, 'h-8 pl-8 text-xs')} />
                  </label>
                )}
              </div>
              {error ? (
                <div role="alert" className="space-y-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                  <p>{error}</p>
                  <button type="button" onClick={reload} className="font-semibold underline underline-offset-4">
                    Reintentar
                  </button>
                </div>
              ) : isLoading && templates.length === 0 ? (
                <SkeletonCards />
              ) : templates.length === 0 ? (
                <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-4 py-8 text-center">
                  <span className="flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand">
                    <MorphIcon icon={Library} size={20} />
                  </span>
                  <p className="text-sm font-medium text-foreground">Aún no hay plantillas</p>
                  <p className="max-w-xs text-xs text-muted-foreground">Diseña el sitio y guárdalo como plantilla para reutilizarlo en otras instituciones.</p>
                  {!formOpen && (
                    <button type="button" className="btn-alt" onClick={(): void => setFormOpen(true)}>
                      <MorphIcon icon={BookmarkPlus} size={14} />
                      Guardar mi diseño actual
                    </button>
                  )}
                </div>
              ) : visible.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">
                  <p>Ninguna plantilla coincide con «{query}».</p>
                  <button type="button" onClick={(): void => setQuery('')} className="inline-flex items-center gap-1 font-semibold text-foreground underline-offset-4 hover:underline">
                    <MorphIcon icon={X} size={12} />
                    Limpiar búsqueda
                  </button>
                </div>
              ) : (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {visible.map((t) => (
                    <TemplateCard key={t.id} template={t} look={looks.get(t.id) ?? null} type={type} highlight={t.id === justSavedId} onOpen={(): void => setSelectedId(t.id)} />
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};
