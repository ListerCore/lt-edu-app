'use client';

import { useRef, type JSX } from 'react';
import { ArrowDown, ArrowUp, Images, Plus, Trash2 } from 'lucide';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { MorphIcon } from '@/components/ui/morph-icon';
import { Textarea } from '@/components/ui/textarea';
import { controlClassName } from '@/features/protected/academic/components/academic-ui';
import { emptyAboutItem, type SiteAboutItem } from '@/lib/site-about';
import { BENEFIT_ICONS } from '@/lib/site-sections';
import { cn } from '@/lib/utils';
import { SITE_SECTION_IMAGE_TYPES, useSiteSectionImage } from '../hooks/use-site-section-image';
import { IconButton, ImageUrlField, move } from './site-sections-editor';

// Building blocks of the "Nosotros" editor: item lists, line lists and the several-photos upload

export const selectClassName = cn(controlClassName, 'h-9 w-full rounded-md border border-input bg-transparent px-2 text-sm');

// Labels and placeholders of each item field
const ITEM_FIELDS: Record<keyof SiteAboutItem, { label: string; placeholder: string; max: number }> = {
  title: { label: 'Título', placeholder: 'Ej.: Certificado oficial', max: 120 },
  text: { label: 'Texto', placeholder: 'Una o dos líneas', max: 400 },
  value: { label: 'Valor', placeholder: 'Ej.: 1635085 · 2012 · 2,000+', max: 160 },
  icon: { label: 'Ícono', placeholder: '', max: 40 },
  imageUrl: { label: 'Imagen', placeholder: '', max: 500 },
  href: { label: 'Enlace', placeholder: 'https://…, /contact o #seccion', max: 300 },
  tag: { label: 'Etiqueta', placeholder: 'Ej.: Sede física · Convenio', max: 40 },
};

export interface ItemFieldOptions {
  // Custom labels per field (e.g. "Año" for a timeline value)
  labels?: Partial<Record<keyof SiteAboutItem, string>>;
  // When set, the tag is a choice among these instead of free text
  tagOptions?: Array<{ key: string; label: string }>;
  imageLabel?: string;
}

// One item (card, row, photo, logo, chip or button) with only the given fields
export const AboutItemFields = ({ id, fields, item, canEdit, options, onChange }: { id: string; fields: Array<keyof SiteAboutItem>; item: SiteAboutItem; canEdit: boolean; options?: ItemFieldOptions; onChange: (patch: Partial<SiteAboutItem>) => void }): JSX.Element => (
  <div className="grid flex-1 gap-2 sm:grid-cols-2">
    {fields.map((f) => {
      const meta = ITEM_FIELDS[f];
      const label = options?.labels?.[f] ?? meta.label;
      const fid = `${id}-${f}`;
      if (f === 'imageUrl') {
        return (
          <div key={f} className="sm:col-span-2">
            <ImageUrlField id={fid} label={options?.imageLabel ?? 'Imagen (opcional)'} value={item.imageUrl} canEdit={canEdit} onChange={(v): void => onChange({ imageUrl: v })} />
          </div>
        );
      }
      if (f === 'icon') {
        return (
          <select key={f} aria-label={label} value={item.icon} disabled={!canEdit} onChange={(e): void => onChange({ icon: e.target.value })} className={selectClassName}>
            <option value="">Ícono: estrella</option>
            {BENEFIT_ICONS.map(({ key, label: l }) => (
              <option key={key} value={key}>
                Ícono: {l}
              </option>
            ))}
          </select>
        );
      }
      if (f === 'tag' && options?.tagOptions) {
        return (
          <select key={f} aria-label={label} value={item.tag} disabled={!canEdit} onChange={(e): void => onChange({ tag: e.target.value })} className={selectClassName}>
            {options.tagOptions.map(({ key, label: l }) => (
              <option key={key} value={key}>
                {label}: {l}
              </option>
            ))}
          </select>
        );
      }
      if (f === 'text') {
        return <Textarea key={f} aria-label={label} value={item.text} placeholder={`${label} — ${meta.placeholder}`} maxLength={meta.max} rows={2} disabled={!canEdit} onChange={(e): void => onChange({ text: e.target.value })} className={cn(controlClassName, 'min-h-0 resize-y sm:col-span-2')} />;
      }
      return <Input key={f} aria-label={label} value={item[f]} placeholder={`${label}${meta.placeholder ? ` — ${meta.placeholder}` : ''}`} maxLength={meta.max} disabled={!canEdit} onChange={(e): void => onChange({ [f]: e.target.value })} className={cn(controlClassName, 'h-9')} />;
    })}
  </div>
);

// Editable list of items: each row with its fields, reorder and remove; add up to max
export const AboutItemList = ({ id, title, itemLabel, items, fields, max, canEdit, options, newItem, onChange }: { id: string; title: string; itemLabel: string; items: SiteAboutItem[]; fields: Array<keyof SiteAboutItem>; max: number; canEdit: boolean; options?: ItemFieldOptions; newItem?: () => SiteAboutItem; onChange: (next: SiteAboutItem[]) => void }): JSX.Element => (
  <div className="space-y-3">
    <p className="text-sm font-semibold text-foreground">
      {title}{' '}
      <span className="font-normal text-muted-foreground">
        ({items.length} de {max})
      </span>
    </p>
    {items.length > 0 && (
      <ul className="space-y-2">
        {items.map((it, i) => (
          <li key={i} className="flex items-start gap-2 rounded-xl border border-border bg-surface/50 p-3">
            <AboutItemFields id={`${id}-${i}`} fields={fields} item={it} canEdit={canEdit} options={options} onChange={(patch): void => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x)))} />
            {canEdit && (
              <div className="flex shrink-0 flex-col">
                <IconButton label="Subir" icon={ArrowUp} disabled={i === 0} onClick={(): void => onChange(move(items, i, i - 1))} />
                <IconButton label="Bajar" icon={ArrowDown} disabled={i === items.length - 1} onClick={(): void => onChange(move(items, i, i + 1))} />
                <IconButton label="Quitar" icon={Trash2} danger onClick={(): void => onChange(items.filter((_, j) => j !== i))} />
              </div>
            )}
          </li>
        ))}
      </ul>
    )}
    {canEdit && items.length < max && (
      <button type="button" className="btn-alt h-9 px-3 text-sm" onClick={(): void => onChange([...items, newItem ? newItem() : emptyAboutItem()])}>
        <MorphIcon icon={Plus} size={15} />
        Agregar {itemLabel.toLowerCase()}
      </button>
    )}
  </div>
);

// A list of short sentences edited as one text box, one per line
export const LinesField = ({ id, label, hint, lines, max, onChange }: { id: string; label: string; hint?: string; lines: string[]; max: number; onChange: (next: string[]) => void }): JSX.Element => (
  <FormField id={id} label={label} hint={hint ?? `Una por línea, hasta ${max}.`}>
    <Textarea id={id} value={lines.join('\n')} rows={Math.min(Math.max(lines.length + 1, 3), 8)} onChange={(e): void => onChange(e.target.value.split('\n').slice(0, max))} className={cn(controlClassName, 'min-h-0 resize-y')} />
  </FormField>
);

// Picks several pictures at once, optimizes and uploads them in order, then hands their stored names
export const MultiImageUpload = ({ label, room, onUploaded }: { label: string; room: number; onUploaded: (names: string[]) => void }): JSX.Element => {
  const input = useRef<HTMLInputElement>(null);
  const { isPending, uploadMany } = useSiteSectionImage();
  return (
    <>
      <input
        ref={input}
        type="file"
        multiple
        accept={SITE_SECTION_IMAGE_TYPES.join(',')}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e): void => {
          // Only as many as still fit; cleared so the same files can be chosen again
          const files = Array.from(e.target.files ?? []).slice(0, room);
          e.target.value = '';
          if (files.length > 0) uploadMany(files, onUploaded);
        }}
      />
      <button type="button" className="btn-brand h-9 px-3 text-sm" disabled={isPending || room <= 0} onClick={(): void => input.current?.click()}>
        <MorphIcon icon={Images} size={15} />
        {isPending ? 'Subiendo fotos…' : label}
      </button>
    </>
  );
};
