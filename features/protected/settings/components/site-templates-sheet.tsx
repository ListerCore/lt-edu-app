'use client';

import { useState, type JSX } from 'react';
import { BookmarkPlus, Library, RefreshCw, Save, Trash2 } from 'lucide';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { MorphIcon } from '@/components/ui/morph-icon';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import { controlClassName } from '@/features/protected/academic/components/academic-ui';
import type { InstitutionType } from '@/features/protected/dashboard/types';
import { siteTemplateValuesOf, useSiteTemplates } from '../hooks/use-site-templates';
import { uploadedImageCountOf } from '../lib/site-template';
import type { SiteTemplate, SiteTemplateValues, SiteValues } from '../types';

const NAME_MAX = 80;
const DESCRIPTION_MAX = 240;

// "2026-12-11T15:04:05Z" → "11 dic. 2026, 10:04" in the viewer's time zone; empty when unknown
const formatWhen = (iso: string): string => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString('es-PE', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

// Confirmation before an action that changes the form or the stored templates; the trigger is a small button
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

// One saved template: what it is, who changed it last, and apply / overwrite / delete
const TemplateCard = ({ template, busy, onApply, onOverwrite, onDelete }: { template: SiteTemplate; busy: boolean; onApply: () => void; onOverwrite: () => void; onDelete: () => void }): JSX.Element => {
  const when = formatWhen(template.updatedAt);
  return (
    <li className="rounded-xl border border-border bg-background p-4">
      <p className="font-semibold text-foreground">{template.name}</p>
      {template.description && <p className="mt-1 text-xs leading-5 text-muted-foreground">{template.description}</p>}
      {(template.updatedByName || when) && <p className="mt-2 text-[11px] text-muted-foreground">{[template.updatedByName, when].filter(Boolean).join(' · ')}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <ConfirmButton label="Aplicar" icon={Library} title={`¿Aplicar «${template.name}»?`} description="Reemplaza en el formulario los colores, la portada, las secciones, la página Nosotros, los avisos y la apariencia. El nombre, el logo, el contacto y las redes de la institución no cambian. Nada se publica hasta que pulses «Guardar sitio web»." confirm="Aplicar plantilla" disabled={busy} onConfirm={onApply} />
        <ConfirmButton label="Actualizar" icon={RefreshCw} title={`¿Reemplazar «${template.name}» con el diseño actual?`} description="La plantilla guarda el diseño que tienes ahora en el formulario, aunque aún no lo hayas publicado. Su versión anterior se pierde." confirm="Reemplazar plantilla" disabled={busy} onConfirm={onOverwrite} />
        <ConfirmButton label="Eliminar" icon={Trash2} title={`¿Eliminar «${template.name}»?`} description="La plantilla deja de estar disponible. Los sitios que ya la aplicaron conservan su diseño." confirm="Eliminar plantilla" destructive disabled={busy} onConfirm={onDelete} />
      </div>
    </li>
  );
};

// Configuración › Sitio web › Plantillas: our own library of site designs. «Guardar plantilla» keeps the design being
// edited (even unsaved) under a name; «Aplicar» fills the form with a saved one, which «Guardar sitio web» publishes as
// usual. Only the platform (canDesign) sees it; the list loads when the panel opens
export const SiteTemplatesSheet = ({ values, type, onApply }: { values: SiteValues; type: InstitutionType; onApply: (next: SiteTemplateValues, name: string) => void }): JSX.Element => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [nameError, setNameError] = useState<string | undefined>();
  const { templates, isLoading, error, reload, save, remove, busyId } = useSiteTemplates(open, values);
  // Uploaded images the template would leave out (they belong to this institution's folder)
  const uploadedImages = open ? uploadedImageCountOf(values) : 0;

  // Saves the current design as a new template; the name is required
  const saveNew = async (): Promise<void> => {
    if (!name.trim()) {
      setNameError('Escribe un nombre para la plantilla.');
      return;
    }
    setNameError(undefined);
    if (await save({ name, description })) {
      setName('');
      setDescription('');
    }
  };

  // Turns the template into form values and closes the panel, so the preview shows the result at once
  const apply = (template: SiteTemplate): void => {
    const next = siteTemplateValuesOf(template, type);
    if (!next) return;
    onApply(next, template.name);
    setOpen(false);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<button type="button" className="btn-alt bg-background shadow-sm" />}>
        <MorphIcon icon={Library} size={14} />
        Plantillas
      </SheetTrigger>
      <SheetContent side="right" className="w-full gap-0 overflow-y-auto sm:max-w-md">
        <SheetHeader className="border-b border-border">
          <SheetTitle>Plantillas del sitio web</SheetTitle>
          <SheetDescription>Tus propios diseños guardados, para reutilizarlos en cualquier institución.</SheetDescription>
        </SheetHeader>

        <section aria-labelledby="site-template-new" className="space-y-4 border-b border-border p-4">
          <h3 id="site-template-new" className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <MorphIcon icon={BookmarkPlus} size={15} />
            Guardar el diseño actual
          </h3>
          <FormField id="site-template-name" label="Nombre" error={nameError}>
            <Input
              id="site-template-name"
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
          <p className="text-xs leading-5 text-muted-foreground">Guarda los colores, la portada, las secciones, la página Nosotros, los avisos y la apariencia, tal como están ahora en el formulario. No guarda el nombre, el logo, el contacto, las redes ni las imágenes subidas al servidor (las direcciones https sí).</p>
          {uploadedImages > 0 && (
            <p className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs leading-5 text-amber-900 dark:text-amber-200">
              Este diseño usa {uploadedImages === 1 ? '1 imagen subida' : `${uploadedImages} imágenes subidas`} al servidor que no se guardará{uploadedImages === 1 ? '' : 'n'} en la plantilla. Si las quieres en la plantilla, usa su dirección https (Cloudinary).
            </p>
          )}
          <button type="button" className="btn-brand w-full justify-center" disabled={busyId === ''} onClick={(): void => void saveNew()}>
            <MorphIcon icon={Save} size={14} />
            {busyId === '' ? 'Guardando…' : 'Guardar plantilla'}
          </button>
        </section>

        <section aria-labelledby="site-template-list" className="space-y-3 p-4">
          <h3 id="site-template-list" className="text-sm font-semibold text-foreground">
            Plantillas guardadas{templates.length > 0 && ` (${templates.length})`}
          </h3>
          {error ? (
            <div role="alert" className="space-y-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
              <p>{error}</p>
              <button type="button" onClick={reload} className="font-semibold underline underline-offset-4">
                Reintentar
              </button>
            </div>
          ) : isLoading && templates.length === 0 ? (
            <p className="text-xs text-muted-foreground" aria-busy="true">
              Cargando plantillas…
            </p>
          ) : templates.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border p-4 text-xs text-muted-foreground">Aún no hay plantillas. Diseña el sitio y guárdalo arriba con un nombre.</p>
          ) : (
            <ul className="space-y-3">
              {templates.map((t) => (
                <TemplateCard key={t.id} template={t} busy={busyId === t.id} onApply={(): void => apply(t)} onOverwrite={(): void => void save({ name: t.name, description: t.description }, t.id)} onDelete={(): void => void remove(t.id)} />
              ))}
            </ul>
          )}
        </section>
      </SheetContent>
    </Sheet>
  );
};
