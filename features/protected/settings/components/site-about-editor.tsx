'use client';

import { useState, type JSX, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, ExternalLink, Plus, Trash2, WandSparkles } from 'lucide';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { MorphIcon } from '@/components/ui/morph-icon';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { controlClassName } from '@/features/protected/academic/components/academic-ui';
import {
  aboutKindInfo,
  buildDefaultAboutPage,
  emptyAboutItem,
  emptyAboutPage,
  emptyAboutSection,
  SITE_ABOUT_ACTION_TONES,
  SITE_ABOUT_KINDS,
  SITE_ABOUT_LIMITS,
  SITE_ABOUT_TONES,
  type SiteAboutFeature,
  type SiteAboutImageCaption,
  type SiteAboutKind,
  type SiteAboutPage,
  type SiteAboutSection,
  type SiteAboutTone,
} from '@/lib/site-about';
import { cn } from '@/lib/utils';
import { AboutItemList, LinesField, MultiImageUpload, selectClassName } from './site-about-fields';
import { GradientMarksHint } from './site-gradient-mark-helper';
import { IconButton, ImageUrlField, move } from './site-sections-editor';

interface SiteAboutEditorProps {
  // undefined while never configured: the page does not exist yet
  about: SiteAboutPage | undefined;
  displayName: string;
  canEdit: boolean;
  error?: string;
  onChange: (next: SiteAboutPage) => void;
}

const RICH_HINT = 'Encierra palabras entre *asteriscos* para resaltarlas con el color de la marca, o entre $$dólares$$ para pintarlas en oro o degradado.';

// Small titled group inside a block's editor
const Group = ({ title, hint, children }: { title: string; hint?: string; children: ReactNode }): JSX.Element => (
  <div className="space-y-3 rounded-xl border border-border p-4">
    <div>
      <p className="text-sm font-semibold text-foreground">{title}</p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
    {children}
  </div>
);

// Overlay texts and the round seal of a block's picture
const CaptionFields = ({ id, caption, sealOnly, onChange }: { id: string; caption: SiteAboutImageCaption; sealOnly: boolean; onChange: (patch: Partial<SiteAboutImageCaption>) => void }): JSX.Element => (
  <div className="grid gap-2 sm:grid-cols-2">
    {!sealOnly && (
      <>
        <Input aria-label="Etiqueta sobre la foto" value={caption.tag} placeholder="Etiqueta — Ej.: Comunidad" maxLength={40} onChange={(e): void => onChange({ tag: e.target.value })} className={cn(controlClassName, 'h-9')} />
        <Input aria-label="Título sobre la foto" value={caption.title} placeholder="Título — Ej.: Educación que transforma vidas" maxLength={120} onChange={(e): void => onChange({ title: e.target.value })} className={cn(controlClassName, 'h-9')} />
        <Input aria-label="Texto sobre la foto" value={caption.text} placeholder="Una línea bajo el título" maxLength={400} onChange={(e): void => onChange({ text: e.target.value })} className={cn(controlClassName, 'h-9 sm:col-span-2')} />
      </>
    )}
    <Input id={`${id}-badge`} aria-label="Sello" value={caption.badge} placeholder="Sello — Ej.: N.º 1 (vacío: sin sello)" maxLength={40} onChange={(e): void => onChange({ badge: e.target.value })} className={cn(controlClassName, 'h-9')} />
    <Input aria-label="Nota del sello" value={caption.badgeNote} placeholder="Nota del sello — Ej.: de la región" maxLength={40} onChange={(e): void => onChange({ badgeNote: e.target.value })} className={cn(controlClassName, 'h-9')} />
  </div>
);

// Texts of the featured card (advantages)
const FeatureFields = ({ id, feature, onChange }: { id: string; feature: SiteAboutFeature; onChange: (patch: Partial<SiteAboutFeature>) => void }): JSX.Element => (
  <div className="grid gap-3 sm:grid-cols-2">
    <Input aria-label="Antetítulo de la tarjeta" value={feature.eyebrow} placeholder="Antetítulo — Ej.: Líder en educación virtual" maxLength={60} onChange={(e): void => onChange({ eyebrow: e.target.value })} className={cn(controlClassName, 'h-9')} />
    <Input aria-label="Título de la tarjeta" value={feature.title} placeholder="Título de la tarjeta" maxLength={160} onChange={(e): void => onChange({ title: e.target.value })} className={cn(controlClassName, 'h-9')} />
    <div className="sm:col-span-2">
      <FormField id={`${id}-feature-text`} label="Texto" hint={RICH_HINT}>
        <Textarea id={`${id}-feature-text`} value={feature.text} maxLength={2000} rows={3} onChange={(e): void => onChange({ text: e.target.value })} className={cn(controlClassName, 'min-h-0 resize-y')} />
      </FormField>
    </div>
    <div className="sm:col-span-2">
      <LinesField id={`${id}-feature-bullets`} label="Lista con checks" lines={feature.bullets} max={SITE_ABOUT_LIMITS.bullets} onChange={(bullets): void => onChange({ bullets })} />
    </div>
    <Input aria-label="Texto del enlace" value={feature.linkLabel} placeholder="Enlace — Ej.: Verificar autorización MINEDU" maxLength={40} onChange={(e): void => onChange({ linkLabel: e.target.value })} className={cn(controlClassName, 'h-9')} />
    <Input aria-label="Destino del enlace" value={feature.linkHref} placeholder="Destino: #registro, /contact o https://…" maxLength={300} onChange={(e): void => onChange({ linkHref: e.target.value })} className={cn(controlClassName, 'h-9')} />
  </div>
);

// Editor of one block: its texts, pictures, buttons, extras and items, collapsed until clicked
const AboutSectionCard = ({ section, index, total, canEdit, onChange, onMove, onRemove }: { section: SiteAboutSection; index: number; total: number; canEdit: boolean; onChange: (next: SiteAboutSection) => void; onMove: (to: number) => void; onRemove: () => void }): JSX.Element => {
  const [open, setOpen] = useState(false);
  const info = aboutKindInfo(section.kind);
  const id = `about-${index}`;
  const set = (patch: Partial<SiteAboutSection>): void => onChange({ ...section, ...patch });
  const has = (x: (typeof info.extras)[number]): boolean => info.extras.includes(x);
  const photos = section.items.filter((it) => it.imageUrl).length;
  return (
    <li className={cn('rounded-2xl border bg-background', section.enabled ? 'border-border' : 'border-dashed border-border opacity-75')}>
      <div className="flex items-center gap-2 px-3 py-2.5 md:px-4">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-secondary text-xs font-bold text-muted-foreground">{String(index + 1).padStart(2, '0')}</span>
        <button type="button" onClick={(): void => setOpen(!open)} aria-expanded={open} aria-controls={`${id}-body`} className="flex min-w-0 flex-1 items-center gap-2 text-left">
          <span className="pill shrink-0 bg-brand-soft text-brand">{info.label}</span>
          <span className="truncate text-sm font-medium text-foreground">{section.title || info.hint}</span>
          {section.kind === 'gallery' && <span className="shrink-0 text-xs text-muted-foreground">{photos} fotos</span>}
          <MorphIcon icon={ChevronDown} size={15} className={cn('ml-auto shrink-0 text-muted-foreground transition-transform', open && 'rotate-180')} />
        </button>
        <Switch checked={section.enabled} disabled={!canEdit} onCheckedChange={(next): void => set({ enabled: next })} aria-label={`Mostrar ${info.label}`} />
        {canEdit && (
          <>
            <IconButton label="Subir" icon={ArrowUp} disabled={index === 0} onClick={(): void => onMove(index - 1)} />
            <IconButton label="Bajar" icon={ArrowDown} disabled={index === total - 1} onClick={(): void => onMove(index + 1)} />
            <IconButton label="Quitar bloque" icon={Trash2} danger onClick={onRemove} />
          </>
        )}
      </div>
      {open && (
        <fieldset id={`${id}-body`} disabled={!canEdit} className="space-y-5 border-t border-border p-4 md:p-5">
          <p className="text-xs text-muted-foreground">{info.hint}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {section.kind !== 'cta' && (
              <>
                <FormField id={`${id}-eyebrow`} label="Antetítulo">
                  <Input id={`${id}-eyebrow`} value={section.eyebrow} placeholder={info.label.toUpperCase()} maxLength={60} onChange={(e): void => set({ eyebrow: e.target.value })} className={controlClassName} />
                </FormField>
                <FormField id={`${id}-nav`} label="Nombre en la barra de secciones">
                  <Input id={`${id}-nav`} value={section.navLabel} placeholder={info.nav} maxLength={30} onChange={(e): void => set({ navLabel: e.target.value })} className={controlClassName} />
                </FormField>
              </>
            )}
            <div className="sm:col-span-2">
              <FormField id={`${id}-title`} label="Título">
                <Input id={`${id}-title`} value={section.title} placeholder={info.label} maxLength={160} onChange={(e): void => set({ title: e.target.value })} className={controlClassName} />
              </FormField>
            </div>
            <div className="sm:col-span-2">
              <FormField id={`${id}-subtitle`} label="Subtítulo (opcional)" hint={RICH_HINT}>
                <Textarea id={`${id}-subtitle`} value={section.subtitle} maxLength={400} rows={2} onChange={(e): void => set({ subtitle: e.target.value })} className={cn(controlClassName, 'min-h-0 resize-y')} />
              </FormField>
            </div>
            {section.kind !== 'cta' && (
              <FormField id={`${id}-tone`} label="Fondo del bloque">
                <select id={`${id}-tone`} value={section.tone} onChange={(e): void => set({ tone: e.target.value as SiteAboutTone })} className={selectClassName}>
                  {SITE_ABOUT_TONES.map(({ key, label }) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </FormField>
            )}
            {has('lead') && (
              <div className="sm:col-span-2">
                <FormField id={`${id}-lead`} label="Texto destacado (con barra lateral)" hint={RICH_HINT}>
                  <Textarea id={`${id}-lead`} value={section.lead} maxLength={400} rows={2} onChange={(e): void => set({ lead: e.target.value })} className={cn(controlClassName, 'min-h-0 resize-y')} />
                </FormField>
              </div>
            )}
            {info.hasBody && (
              <div className="sm:col-span-2">
                <FormField id={`${id}-body-text`} label={section.kind === 'registry' ? 'Texto de la tarjeta de autorización' : 'Texto'} hint={section.kind === 'intro' ? `Deja una línea en blanco para separar párrafos. ${RICH_HINT}` : undefined}>
                  <Textarea id={`${id}-body-text`} value={section.body} maxLength={2000} rows={section.kind === 'intro' ? 5 : 2} onChange={(e): void => set({ body: e.target.value })} className={cn(controlClassName, 'min-h-0 resize-y')} />
                </FormField>
              </div>
            )}
            {has('bullets') && (
              <div className="sm:col-span-2">
                <LinesField id={`${id}-bullets`} label="Lista con checks" lines={section.bullets} max={SITE_ABOUT_LIMITS.bullets} onChange={(bullets): void => set({ bullets })} />
              </div>
            )}
            {info.hasImage && (
              <div className="sm:col-span-2">
                <ImageUrlField id={`${id}-image`} label={info.imageLabel} value={section.imageUrl} canEdit={canEdit} onChange={(v): void => set({ imageUrl: v })} />
              </div>
            )}
            {info.hasCtas && (
              <>
                <Input aria-label="Texto del botón principal" value={section.ctaLabel} placeholder="Botón principal: texto" maxLength={40} onChange={(e): void => set({ ctaLabel: e.target.value })} className={cn(controlClassName, 'h-9')} />
                <Input
                  aria-label="Destino del botón principal"
                  value={section.ctaHref}
                  placeholder={section.kind === 'registry' ? 'Vacío: ficha ESCALE del código modular' : 'Destino: https://…, /contact o #seccion'}
                  maxLength={300}
                  onChange={(e): void => set({ ctaHref: e.target.value })}
                  className={cn(controlClassName, 'h-9')}
                />
                {section.kind === 'cta' && (
                  <>
                    <Input aria-label="Texto del botón secundario" value={section.secondaryCtaLabel} placeholder="Botón secundario: texto" maxLength={40} onChange={(e): void => set({ secondaryCtaLabel: e.target.value })} className={cn(controlClassName, 'h-9')} />
                    <Input aria-label="Destino del botón secundario" value={section.secondaryCtaHref} placeholder="Vacío: abre WhatsApp" maxLength={300} onChange={(e): void => set({ secondaryCtaHref: e.target.value })} className={cn(controlClassName, 'h-9')} />
                  </>
                )}
              </>
            )}
          </div>

          {section.kind === 'registry' && <p className="rounded-lg bg-brand-soft/60 px-3 py-2 text-xs text-foreground">Verificación: con el destino vacío, el botón abre la ficha oficial de ESCALE (MINEDU) del dato «Código modular» (7 dígitos). La barra de secciones puede enlazar a este bloque con <code>#registro</code>.</p>}

          {has('caption') && (
            <Group title={has('feature') ? 'Sello sobre la foto' : 'Leyenda sobre la foto'} hint="Se muestra sobre la foto del bloque.">
              <CaptionFields id={id} caption={section.imageCaption} sealOnly={has('feature')} onChange={(patch): void => set({ imageCaption: { ...section.imageCaption, ...patch } })} />
            </Group>
          )}

          {has('feature') && (
            <Group title="Tarjeta destacada" hint="Va junto a la foto del bloque, antes de las tarjetas.">
              <FeatureFields id={id} feature={section.feature} onChange={(patch): void => set({ feature: { ...section.feature, ...patch } })} />
            </Group>
          )}

          {has('side') && (
            <Group title="Línea de tiempo" hint="Junto a la foto: año, hito y una línea.">
              <Input aria-label="Título de la línea de tiempo" value={section.sideTitle} placeholder="Título — Ej.: Nuestra trayectoria" maxLength={60} onChange={(e): void => set({ sideTitle: e.target.value })} className={cn(controlClassName, 'h-9')} />
              <AboutItemList id={`${id}-side`} title="Hitos" itemLabel="Hito" items={section.sideItems} fields={['value', 'title', 'text']} max={SITE_ABOUT_LIMITS.items} canEdit={canEdit} options={{ labels: { value: 'Año' } }} onChange={(sideItems): void => set({ sideItems })} />
            </Group>
          )}

          {info.itemFields.length > 0 && (
            <div className="space-y-3">
              {section.kind === 'gallery' && canEdit && (
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-brand/40 bg-brand-soft/30 p-3">
                  <MultiImageUpload label="Subir varias fotos" room={SITE_ABOUT_LIMITS.items - section.items.length} onUploaded={(names): void => set({ items: [...section.items, ...names.map((n) => ({ ...emptyAboutItem(), imageUrl: n }))] })} />
                  <span className="text-xs text-muted-foreground">Elige varias a la vez: se optimizan en WebP y se agregan al final. La primera se muestra grande.</span>
                </div>
              )}
              <AboutItemList
                id={`${id}-item`}
                title={`${info.itemLabel}s`}
                itemLabel={info.itemLabel}
                items={section.items}
                fields={info.itemFields}
                max={SITE_ABOUT_LIMITS.items}
                canEdit={canEdit}
                options={{ imageLabel: section.kind === 'partners' ? 'Logo (opcional)' : section.kind === 'gallery' ? 'Foto' : 'Imagen (opcional; reemplaza al ícono)' }}
                onChange={(items): void => set({ items })}
              />
            </div>
          )}
        </fieldset>
      )}
    </li>
  );
};

// Cover of /about: texts, figures, buttons, round photos and the in-page bar's buttons
const CoverFields = ({ page, displayName, canEdit, set }: { page: SiteAboutPage; displayName: string; canEdit: boolean; set: (patch: Partial<SiteAboutPage>) => void }): JSX.Element => (
  <fieldset disabled={!canEdit} className="mt-6 grid gap-4 sm:grid-cols-2">
    <label className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface/50 px-4 py-3 sm:col-span-2">
      <span>
        <span className="block text-sm font-semibold text-foreground">Publicar la página</span>
        <span className="block text-xs text-muted-foreground">Apagada: la página no existe y el menú no la muestra.</span>
      </span>
      <Switch checked={page.enabled} onCheckedChange={(next): void => set({ enabled: next })} aria-label="Publicar la página Nosotros" />
    </label>
    <FormField id="about-nav-label" label="Nombre en el menú">
      <Input id="about-nav-label" value={page.navLabel} placeholder="Nosotros" maxLength={30} onChange={(e): void => set({ navLabel: e.target.value })} className={controlClassName} />
    </FormField>
    <FormField id="about-badge" label="Insignia de portada">
      <Input id="about-badge" value={page.badge} placeholder="Ej.: Autorizado MINEDU · Código 1635085" maxLength={80} onChange={(e): void => set({ badge: e.target.value })} className={controlClassName} />
    </FormField>
    <FormField id="about-kicker" label="Línea sobre el título">
      <Input id="about-kicker" value={page.kicker} placeholder="Ej.: CEBA INTERNACIONAL" maxLength={60} onChange={(e): void => set({ kicker: e.target.value })} className={controlClassName} />
    </FormField>
    <FormField id="about-title-field" label="Título de portada">
      <Input id="about-title-field" value={page.title} placeholder={`Conoce ${displayName || 'la institución'}`} maxLength={160} onChange={(e): void => set({ title: e.target.value })} className={controlClassName} />
    </FormField>
    <div className="sm:col-span-2">
      <FormField id="about-subtitle" label="Subtítulo de portada" hint={RICH_HINT}>
        <Textarea id="about-subtitle" value={page.subtitle} maxLength={400} rows={2} onChange={(e): void => set({ subtitle: e.target.value })} className={cn(controlClassName, 'min-h-0 resize-y')} />
      </FormField>
    </div>
    <GradientMarksHint className="sm:col-span-2" />
    <div className="sm:col-span-2">
      <AboutItemList id="about-stats" title="Cifras de portada" itemLabel="Cifra" items={page.stats} fields={['value', 'title']} max={SITE_ABOUT_LIMITS.stats} canEdit={canEdit} options={{ labels: { value: 'Cifra', title: 'Texto' } }} onChange={(stats): void => set({ stats })} />
    </div>
    <Input aria-label="Texto del botón principal de portada" value={page.ctaLabel} placeholder="Botón principal — Ej.: Matricúlate ahora" maxLength={40} onChange={(e): void => set({ ctaLabel: e.target.value })} className={cn(controlClassName, 'h-9')} />
    <Input aria-label="Destino del botón principal de portada" value={page.ctaHref} placeholder="Destino: /contact, #seccion o https://…" maxLength={300} onChange={(e): void => set({ ctaHref: e.target.value })} className={cn(controlClassName, 'h-9')} />
    <Input aria-label="Texto del botón secundario de portada" value={page.secondaryCtaLabel} placeholder="Botón secundario — Ej.: Consultar" maxLength={40} onChange={(e): void => set({ secondaryCtaLabel: e.target.value })} className={cn(controlClassName, 'h-9')} />
    <Input aria-label="Destino del botón secundario de portada" value={page.secondaryCtaHref} placeholder="Vacío: abre WhatsApp" maxLength={300} onChange={(e): void => set({ secondaryCtaHref: e.target.value })} className={cn(controlClassName, 'h-9')} />
    <div className="sm:col-span-2">
      <ImageUrlField id="about-cover" label="Foto de fondo de portada (opcional)" value={page.imageUrl} canEdit={canEdit} onChange={(v): void => set({ imageUrl: v })} hint="Sin foto, la portada usa los colores de la marca." />
    </div>
    <div className="space-y-3 rounded-xl border border-border p-4 sm:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-foreground">
            Fotos redondas de la tarjeta de portada{' '}
            <span className="font-normal text-muted-foreground">
              ({page.peopleImages.length} de {SITE_ABOUT_LIMITS.people})
            </span>
          </p>
          <p className="text-xs text-muted-foreground">Egresados, docentes o directivos. La primera sale más grande.</p>
        </div>
        {canEdit && <MultiImageUpload label="Subir fotos" room={SITE_ABOUT_LIMITS.people - page.peopleImages.length} onUploaded={(names): void => set({ peopleImages: [...page.peopleImages, ...names] })} />}
      </div>
      {page.peopleImages.map((src, i) => (
        <div key={i} className="flex items-end gap-2">
          <div className="flex-1">
            <ImageUrlField id={`about-people-${i}`} label={`Foto ${i + 1}`} value={src} canEdit={canEdit} onChange={(v): void => set({ peopleImages: page.peopleImages.map((x, j) => (j === i ? v : x)) })} />
          </div>
          {canEdit && <IconButton label="Quitar foto" icon={Trash2} danger onClick={(): void => set({ peopleImages: page.peopleImages.filter((_, j) => j !== i) })} />}
        </div>
      ))}
      <Input aria-label="Leyenda de las fotos" value={page.peopleCaption} placeholder="Leyenda — Ej.: Egresados con certificado MINEDU" maxLength={120} onChange={(e): void => set({ peopleCaption: e.target.value })} className={cn(controlClassName, 'h-9')} />
    </div>
    <label className="flex items-center gap-3 text-sm text-foreground sm:col-span-2">
      <Switch checked={page.showSubnav} onCheckedChange={(next): void => set({ showSubnav: next })} aria-label="Mostrar barra de secciones" />
      Mostrar la barra fija de secciones (Institución, Ventajas, MINEDU…) bajo la portada
    </label>
    {page.showSubnav && (
      <div className="sm:col-span-2">
        <AboutItemList
          id="about-actions"
          title="Botones de la barra de secciones"
          itemLabel="Botón"
          items={page.subnavActions}
          fields={['title', 'href', 'tag']}
          max={SITE_ABOUT_LIMITS.actions}
          canEdit={canEdit}
          options={{ labels: { title: 'Texto', href: 'Destino', tag: 'Estilo' }, tagOptions: SITE_ABOUT_ACTION_TONES }}
          newItem={(): SiteAboutPage['subnavActions'][number] => ({ ...emptyAboutItem(), tag: 'secondary' })}
          onChange={(subnavActions): void => set({ subnavActions })}
        />
        <p className="mt-2 text-xs text-muted-foreground">Ej.: «Sé socio» (dorado) → /contact y «Verificar MINEDU» → #registro. Sin botones, la barra usa los del registro y la franja final.</p>
      </div>
    )}
  </fieldset>
);

// Configuración › Sitio web › Nosotros: cover of /about and its blocks (add, reorder, hide, edit). Starts empty; the
// suggested template fills a complete page modeled on a CEBA "Nosotros" page
export const SiteAboutEditor = ({ about, displayName, canEdit, error, onChange }: SiteAboutEditorProps): JSX.Element => {
  const [kindToAdd, setKindToAdd] = useState<SiteAboutKind>('advantages');
  const page: SiteAboutPage = about ?? emptyAboutPage();
  const set = (patch: Partial<SiteAboutPage>): void => onChange({ ...page, ...patch });
  const setSections = (sections: SiteAboutSection[]): void => set({ sections });

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-background p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold text-foreground">Página «Nosotros»</h2>
            <p className="mt-0.5 max-w-2xl text-sm leading-6 text-muted-foreground">Una página aparte (<code>/about</code>) con la institución, ventajas, registro oficial, misión, galería, modalidades, horarios y convenios. Todas las fotos se pueden subir desde aquí. Aparece en el menú del encabezado cuando está activa.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {canEdit && (
              <button
                type="button"
                className="btn-alt h-9 px-3 text-sm"
                onClick={(): void => {
                  // Replaces only after confirming when there are blocks already
                  if (page.sections.length === 0 || window.confirm('¿Reemplazar la portada y los bloques actuales por la plantilla sugerida?')) onChange(buildDefaultAboutPage(displayName));
                }}
              >
                <MorphIcon icon={WandSparkles} size={15} />
                Cargar plantilla sugerida
              </button>
            )}
            {about?.enabled && (
              <a href="/about" target="_blank" rel="noopener noreferrer" className="btn-alt h-9 px-3 text-sm">
                <MorphIcon icon={ExternalLink} size={15} />
                Ver página
              </a>
            )}
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        <CoverFields page={page} displayName={displayName} canEdit={canEdit} set={set} />
      </section>

      <section className="rounded-2xl border border-border bg-background p-5 md:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-foreground">Bloques de la página</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Ordénalos con las flechas, apágalos con el interruptor o haz clic para editar. {page.sections.length} de {SITE_ABOUT_LIMITS.sections}.
            </p>
          </div>
          {canEdit && page.sections.length < SITE_ABOUT_LIMITS.sections && (
            <div className="flex items-center gap-2">
              <select aria-label="Tipo de bloque a agregar" value={kindToAdd} onChange={(e): void => setKindToAdd(e.target.value as SiteAboutKind)} className={cn(selectClassName, 'w-56')}>
                {SITE_ABOUT_KINDS.map(({ key, label }) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
              <button type="button" className="btn-brand h-9 px-3 text-sm" onClick={(): void => setSections([...page.sections, emptyAboutSection(kindToAdd)])}>
                <MorphIcon icon={Plus} size={15} />
                Agregar
              </button>
            </div>
          )}
        </div>

        {page.sections.length === 0 ? (
          <p className="mt-6 rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">Aún no hay bloques. Usa «Cargar plantilla sugerida» o agrega uno.</p>
        ) : (
          <ol className="mt-6 space-y-3">
            {page.sections.map((s, i) => (
              <AboutSectionCard
                key={`${i}-${s.kind}`}
                section={s}
                index={i}
                total={page.sections.length}
                canEdit={canEdit}
                onChange={(next): void => setSections(page.sections.map((x, j) => (j === i ? next : x)))}
                onMove={(to): void => setSections(move(page.sections, i, to))}
                onRemove={(): void => setSections(page.sections.filter((_, j) => j !== i))}
              />
            ))}
          </ol>
        )}
      </section>
    </div>
  );
};
