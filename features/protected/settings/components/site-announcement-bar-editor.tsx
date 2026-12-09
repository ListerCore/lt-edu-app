'use client';

import { useState, type JSX } from 'react';
import { ArrowDown, ArrowUp, Copy, Monitor, Moon, Plus, RefreshCw, Smartphone, Sun, Trash2 } from 'lucide';
import { AnnouncementBarView } from '@/components/layout/announcement-bar';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { MorphIcon } from '@/components/ui/morph-icon';
import { Switch } from '@/components/ui/switch';
import { controlClassName } from '@/features/protected/academic/components/academic-ui';
import type { InstitutionType } from '@/features/protected/dashboard/types';
import {
  ANNOUNCEMENT_AUDIENCES,
  ANNOUNCEMENT_CTA_STYLES,
  ANNOUNCEMENT_DEVICES,
  ANNOUNCEMENT_DISMISS_DURATIONS,
  ANNOUNCEMENT_ICONS,
  ANNOUNCEMENT_KINDS,
  ANNOUNCEMENT_LIMITS,
  ANNOUNCEMENT_POSITIONS,
  ANNOUNCEMENT_SCROLLS,
  ANNOUNCEMENT_SOURCES,
  ANNOUNCEMENT_STATUSES,
  ANNOUNCEMENT_SURFACES,
  ANNOUNCEMENT_TONES,
  createDefaultAnnouncementItem,
  DEFAULT_ANNOUNCEMENT_TIMEZONE,
  resolveAnnouncementContent,
  resolveAnnouncementPalette,
} from '@/lib/announcement-bar';
import { isHexColor } from '@/lib/brand';
import { siteConfig } from '@/lib/site';
import { socialLinksOf } from '@/lib/social-networks';
import type { SiteAnnouncementBar, SiteAnnouncementItem, SiteAnnouncementSlide, SiteConfig } from '@/lib/types';
import { cn } from '@/lib/utils';
import type { SiteValues } from '../types';

interface EditorProps {
  bar: SiteAnnouncementBar;
  siteValues: SiteValues;
  type: InstitutionType;
  canEdit: boolean;
  error?: string;
  onChange: (next: SiteAnnouncementBar) => void;
}

const selectClass = cn(controlClassName, 'h-10 w-full rounded-md border border-input bg-transparent px-2 text-sm');

const statusBadge = (status: SiteAnnouncementItem['status']): { label: string; cls: string } => {
  if (status === 'active') return { label: 'Activa', cls: 'bg-success/15 text-success' };
  if (status === 'scheduled') return { label: 'Programada', cls: 'bg-brand-soft text-brand' };
  return { label: 'Inactiva', cls: 'bg-secondary text-muted-foreground' };
};

// Builds a synthetic SiteConfig from current unsaved form values so the live preview reflects edits immediately
const previewSiteFromValues = (v: SiteValues, type: InstitutionType): SiteConfig => ({
  ...siteConfig,
  institutionType: type,
  name: v.displayName.trim() || 'Institución',
  tagline: v.tagline.trim() || siteConfig.tagline,
  whatsapp: { number: v.whatsappNumber.trim(), message: v.whatsappMessage.trim() || 'Hola' },
  brand: {
    logoUrl: v.logoUrl,
    heroUrl: '',
    heroVideoUrl: '',
    social: socialLinksOf(v),
    primaryColor: v.primaryColor,
    accentColor: v.accentColor,
    hero: { badge: v.heroBadge, title: v.heroTitle, subtitle: v.heroSubtitle, highlights: v.highlights, ...v.hero },
    sections: v.sections,
    design: v.design,
    levels: [{ name: 'Ejemplo de nivel', description: '', grades: ['1.°', '2.°'] }],
    attentionModes: ['in_person', 'distance'],
  },
});

// Admin editor for Module 1 (Announcement Bar) inside Diseño del sitio: campaign list, 4-block configurator,
// live data-binding preview, WCAG AA contrast check, and Desktop/Mobile + Light/Dark preview
export const SiteAnnouncementBarEditor = ({ bar, siteValues, type, canEdit, error, onChange }: EditorProps): JSX.Element => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [previewMobile, setPreviewMobile] = useState(false);
  const [previewDark, setPreviewDark] = useState(false);
  const [previewNowMs] = useState<number>(() => Date.now());

  const safeIndex = bar.items.length > 0 ? Math.min(selectedIndex, bar.items.length - 1) : -1;
  const activeItem = safeIndex >= 0 ? bar.items[safeIndex] : null;
  const previewSite = previewSiteFromValues(siteValues, type);

  const updateItem = (idx: number, patch: Partial<SiteAnnouncementItem>): void => {
    const next = bar.items.map((it, i) => (i === idx ? { ...it, ...patch } : it));
    onChange({ ...bar, items: next });
  };

  const addItem = (): void => {
    if (bar.items.length >= ANNOUNCEMENT_LIMITS.items) return;
    const nextNum = bar.items.length + 1;
    const fresh = createDefaultAnnouncementItem(nextNum);
    let candidate = fresh.id;
    let suffix = nextNum;
    while (bar.items.some((x) => x.id === candidate)) {
      suffix += 1;
      candidate = `aviso-${suffix}`;
    }
    const nextItems = [...bar.items, { ...fresh, id: candidate }];
    onChange({ ...bar, enabled: true, items: nextItems });
    setSelectedIndex(nextItems.length - 1);
  };

  const duplicateItem = (idx: number): void => {
    if (bar.items.length >= ANNOUNCEMENT_LIMITS.items) return;
    const base = bar.items[idx];
    const copyId = `${base.id.slice(0, 42)}-copia`;
    const nextItems = [...bar.items];
    nextItems.splice(idx + 1, 0, { ...base, id: copyId, status: 'inactive' });
    onChange({ ...bar, items: nextItems });
    setSelectedIndex(idx + 1);
  };

  const moveItem = (from: number, to: number): void => {
    if (to < 0 || to >= bar.items.length) return;
    const nextItems = [...bar.items];
    const [moved] = nextItems.splice(from, 1);
    nextItems.splice(to, 0, moved);
    onChange({ ...bar, items: nextItems });
    setSelectedIndex(to);
  };

  const removeItem = (idx: number): void => {
    const nextItems = bar.items.filter((_, i) => i !== idx);
    onChange({ ...bar, items: nextItems });
    setSelectedIndex(Math.max(0, idx - 1));
  };

  const palette = activeItem ? resolveAnnouncementPalette(activeItem, siteValues.primaryColor, siteValues.accentColor, previewDark) : null;
  const resolvedPreview = activeItem ? resolveAnnouncementContent(activeItem, previewSite, { title: 'Comunicado institucional de ejemplo', slug: 'ejemplo' }) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-surface/50 p-4">
        <label className="flex items-start gap-3">
          <Switch checked={bar.enabled} disabled={!canEdit} onCheckedChange={(enabled): void => onChange({ ...bar, enabled })} className="mt-1" />
          <span>
            <span className="block text-sm font-semibold text-foreground">Habilitar motor de barra de anuncios</span>
            <span className="block max-w-xl text-xs leading-5 text-muted-foreground">
              Solo se muestra como máximo 1 barra a la vez: prioridad <strong>Estado</strong> &gt; <strong>Programada</strong> &gt; <strong>Activa</strong> (desempate por prioridad numérica).
            </span>
          </span>
        </label>
        {canEdit && bar.items.length < ANNOUNCEMENT_LIMITS.items && (
          <button type="button" onClick={addItem} className="btn-alt h-9 px-4 text-sm">
            <MorphIcon icon={Plus} size={15} />
            Nueva barra ({bar.items.length}/{ANNOUNCEMENT_LIMITS.items})
          </button>
        )}
      </div>

      {bar.items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No hay barras configuradas todavía. Haz clic en <strong>Nueva barra</strong> para crear la primera campaña.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Campañas ({bar.items.length})</p>
            <ul className="space-y-2">
              {bar.items.map((it, idx) => {
                const st = statusBadge(it.status);
                const pal = resolveAnnouncementPalette(it, siteValues.primaryColor, siteValues.accentColor, false);
                const selected = idx === safeIndex;
                return (
                  <li key={`${it.id}-${idx}`} className={cn('rounded-xl border p-3 transition-colors', selected ? 'border-brand bg-brand-soft/40' : 'border-border bg-background')}>
                    <button type="button" onClick={(): void => setSelectedIndex(idx)} className="w-full text-left">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate font-mono text-xs font-semibold text-foreground">{it.id || `barra-${idx + 1}`}</span>
                        <span className={cn('pill', st.cls)}>{st.label}</span>
                      </span>
                      <span className="mt-1 block truncate text-xs text-muted-foreground">{ANNOUNCEMENT_KINDS.find((k) => k.key === it.kind)?.label ?? it.kind}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                        <span>Prioridad: {it.priority}</span>
                        {!pal.meetsWcagAA && <span className="text-destructive font-medium">Contraste {pal.contrast}:1</span>}
                      </span>
                    </button>
                    {canEdit && (
                      <div className="mt-2 flex items-center justify-end gap-1 border-t border-border pt-2">
                        <button type="button" aria-label="Subir" disabled={idx === 0} onClick={(): void => moveItem(idx, idx - 1)} className="flex size-7 items-center justify-center rounded text-muted-foreground hover:bg-secondary disabled:opacity-30">
                          <MorphIcon icon={ArrowUp} size={13} />
                        </button>
                        <button type="button" aria-label="Bajar" disabled={idx === bar.items.length - 1} onClick={(): void => moveItem(idx, idx + 1)} className="flex size-7 items-center justify-center rounded text-muted-foreground hover:bg-secondary disabled:opacity-30">
                          <MorphIcon icon={ArrowDown} size={13} />
                        </button>
                        <button type="button" aria-label="Duplicar" disabled={bar.items.length >= ANNOUNCEMENT_LIMITS.items} onClick={(): void => duplicateItem(idx)} className="flex size-7 items-center justify-center rounded text-muted-foreground hover:bg-secondary disabled:opacity-30">
                          <MorphIcon icon={Copy} size={13} />
                        </button>
                        <button type="button" aria-label="Eliminar" onClick={(): void => removeItem(idx)} className="flex size-7 items-center justify-center rounded text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                          <MorphIcon icon={Trash2} size={13} />
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {activeItem && (
            <div className="space-y-6 rounded-xl border border-border bg-background p-4 md:p-5">
              {/* Live preview */}
              <div className="space-y-2 rounded-xl border border-border bg-surface p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-foreground">Vista previa en vivo</span>
                  <div className="flex items-center gap-2">
                    {palette && (
                      <span className={cn('pill', palette.meetsWcagAA ? 'bg-success/15 text-success' : 'bg-destructive/15 text-destructive')}>
                        Contraste {palette.contrast}:1 {palette.meetsWcagAA ? '· WCAG AA' : '· Bajo (< 4.5:1)'}
                      </span>
                    )}
                    <button type="button" aria-pressed={previewMobile} onClick={(): void => setPreviewMobile((v) => !v)} className="inline-flex h-7 items-center gap-1 rounded-md border border-border bg-background px-2 text-xs text-foreground">
                      <MorphIcon icon={previewMobile ? Smartphone : Monitor} size={13} />
                      {previewMobile ? 'Móvil' : 'Escritorio'}
                    </button>
                    <button type="button" aria-pressed={previewDark} onClick={(): void => setPreviewDark((v) => !v)} className="inline-flex h-7 items-center gap-1 rounded-md border border-border bg-background px-2 text-xs text-foreground">
                      <MorphIcon icon={previewDark ? Moon : Sun} size={13} />
                      {previewDark ? 'Oscuro' : 'Claro'}
                    </button>
                  </div>
                </div>
                <div className={cn('mx-auto overflow-hidden rounded-xl transition-all', previewMobile ? 'max-w-[375px]' : 'w-full')}>
                  {resolvedPreview?.ok ? (
                    <AnnouncementBarView
                      item={activeItem}
                      content={resolvedPreview}
                      brandPrimary={siteValues.primaryColor}
                      brandAccent={siteValues.accentColor}
                      isDark={previewDark}
                      isMobile={previewMobile}
                      nowMs={previewNowMs}
                      countdownTargetMs={previewNowMs + 86400000}
                      preview
                    />
                  ) : (
                    <p className="rounded-xl border border-dashed border-border bg-background px-4 py-3 text-center text-xs text-muted-foreground">
                      Completa el mensaje o asegura que la fuente vinculada tenga datos en esta institución para previsualizar.
                    </p>
                  )}
                </div>
              </div>

              {/* Block 1: Content & Data Binding */}
              <fieldset disabled={!canEdit} className="space-y-4">
                <legend className="text-sm font-semibold text-foreground">1. Contenido y origen de datos (Binding)</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField id={`ann-id-${safeIndex}`} label="ID de campaña" hint="Al cambiarlo se vuelve a mostrar a quienes cerraron la anterior.">
                    <div className="flex gap-2">
                      <Input id={`ann-id-${safeIndex}`} value={activeItem.id} maxLength={48} onChange={(e): void => updateItem(safeIndex, { id: e.target.value })} className={controlClassName} />
                      <button type="button" title="Generar nuevo ID" onClick={(): void => updateItem(safeIndex, { id: `${activeItem.kind}-${Date.now().toString(36)}` })} className="btn-alt h-10 shrink-0 px-3 text-xs">
                        <MorphIcon icon={RefreshCw} size={14} />
                      </button>
                    </div>
                  </FormField>

                  <FormField id={`ann-kind-${safeIndex}`} label="Tipo de barra">
                    <select
                      id={`ann-kind-${safeIndex}`}
                      value={activeItem.kind}
                      onChange={(e): void => {
                        const kind = e.target.value as SiteAnnouncementItem['kind'];
                        updateItem(safeIndex, {
                          kind,
                          position: kind === 'floating_bottom' ? 'bottom' : activeItem.position,
                          surface: kind === 'status' ? 'semantic' : activeItem.surface,
                        });
                      }}
                      className={selectClass}
                    >
                      {ANNOUNCEMENT_KINDS.map((k) => (
                        <option key={k.key} value={k.key}>
                          {k.label}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  {activeItem.kind !== 'carousel' && (
                    <FormField id={`ann-source-${safeIndex}`} label="Fuente de datos">
                      <select
                        id={`ann-source-${safeIndex}`}
                        value={activeItem.source}
                        onChange={(e): void => updateItem(safeIndex, { source: e.target.value as SiteAnnouncementItem['source'] })}
                        className={selectClass}
                      >
                        {ANNOUNCEMENT_SOURCES.map((s) => (
                          <option key={s.key} value={s.key}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </FormField>
                  )}

                  <FormField id={`ann-icon-${safeIndex}`} label="Ícono (opcional)">
                    <select id={`ann-icon-${safeIndex}`} value={activeItem.icon} onChange={(e): void => updateItem(safeIndex, { icon: e.target.value as SiteAnnouncementItem['icon'] })} className={selectClass}>
                      <option value="">Sin ícono</option>
                      {ANNOUNCEMENT_ICONS.map((ic) => (
                        <option key={ic.key} value={ic.key}>
                          {ic.label}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField id={`ann-badge-${safeIndex}`} label="Etiqueta / Badge (1–2 palabras)" hint="Opcional. Máx. 24 caracteres.">
                    <Input id={`ann-badge-${safeIndex}`} value={activeItem.badge} maxLength={24} placeholder="NUEVO" onChange={(e): void => updateItem(safeIndex, { badge: e.target.value })} className={controlClassName} />
                  </FormField>
                </div>

                {activeItem.kind !== 'carousel' && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField id={`ann-text-${safeIndex}`} label={`Mensaje principal (${activeItem.text.length}/160)`} hint="Recomendado: 60–90 caracteres. Vacío en fuente automática usa el dato del sistema.">
                      <Input id={`ann-text-${safeIndex}`} value={activeItem.text} maxLength={160} placeholder="Ej.: Matrícula abierta 2027 · Vacantes limitadas" onChange={(e): void => updateItem(safeIndex, { text: e.target.value })} className={controlClassName} />
                    </FormField>
                    <FormField id={`ann-mobile-${safeIndex}`} label={`Texto corto móvil (${activeItem.mobileText.length}/100)`} hint="Opcional para pantallas < 640px.">
                      <Input id={`ann-mobile-${safeIndex}`} value={activeItem.mobileText} maxLength={100} placeholder="Ej.: Matrícula abierta 2027" onChange={(e): void => updateItem(safeIndex, { mobileText: e.target.value })} className={controlClassName} />
                    </FormField>
                  </div>
                )}

                {activeItem.kind === 'carousel' && (
                  <div className="space-y-3 rounded-xl border border-border p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-foreground">Mensajes del carrusel ({activeItem.slides.length} de 4)</span>
                      {activeItem.slides.length < ANNOUNCEMENT_LIMITS.maxSlides && (
                        <button
                          type="button"
                          onClick={(): void => updateItem(safeIndex, { slides: [...activeItem.slides, { source: 'manual', text: '', mobileText: '', ctaLabel: '', ctaHref: '' }] })}
                          className="btn-alt h-8 px-3 text-xs"
                        >
                          <MorphIcon icon={Plus} size={13} />
                          Agregar mensaje
                        </button>
                      )}
                    </div>
                    {activeItem.slides.map((sl, sIdx) => {
                      const setSlide = (patch: Partial<SiteAnnouncementSlide>): void =>
                        updateItem(safeIndex, { slides: activeItem.slides.map((x, j) => (j === sIdx ? { ...x, ...patch } : x)) });
                      return (
                        <div key={sIdx} className="grid gap-2 rounded-lg border border-border p-2.5 sm:grid-cols-2">
                          <select aria-label={`Mensaje ${sIdx + 1}: fuente`} value={sl.source} onChange={(e): void => setSlide({ source: e.target.value as SiteAnnouncementSlide['source'] })} className={selectClass}>
                            {ANNOUNCEMENT_SOURCES.map((s) => (
                              <option key={s.key} value={s.key}>
                                {s.label}
                              </option>
                            ))}
                          </select>
                          <div className="flex gap-2">
                            <Input aria-label={`Mensaje ${sIdx + 1}: texto`} value={sl.text} maxLength={160} placeholder="Texto del mensaje" onChange={(e): void => setSlide({ text: e.target.value })} className={controlClassName} />
                            {activeItem.slides.length > ANNOUNCEMENT_LIMITS.minSlides && (
                              <button type="button" aria-label="Quitar mensaje" onClick={(): void => updateItem(safeIndex, { slides: activeItem.slides.filter((_, j) => j !== sIdx) })} className="flex size-10 shrink-0 items-center justify-center rounded-md text-destructive hover:bg-destructive/10">
                                <MorphIcon icon={Trash2} size={14} />
                              </button>
                            )}
                          </div>
                          <Input aria-label={`Mensaje ${sIdx + 1}: CTA`} value={sl.ctaLabel} maxLength={36} placeholder="Texto botón (opcional)" onChange={(e): void => setSlide({ ctaLabel: e.target.value })} className={controlClassName} />
                          <Input aria-label={`Mensaje ${sIdx + 1}: enlace`} value={sl.ctaHref} maxLength={300} placeholder="Enlace /ruta o https://..." onChange={(e): void => setSlide({ ctaHref: e.target.value })} className={controlClassName} />
                        </div>
                      );
                    })}
                  </div>
                )}

                {activeItem.kind === 'coupon' && (
                  <FormField id={`ann-coupon-${safeIndex}`} label="Código de cupón copiable">
                    <Input id={`ann-coupon-${safeIndex}`} value={activeItem.couponCode} maxLength={32} placeholder="Ej.: MATRICULA2027" onChange={(e): void => updateItem(safeIndex, { couponCode: e.target.value })} className={controlClassName} />
                  </FormField>
                )}

                {activeItem.kind === 'countdown' && (
                  <FormField id={`ann-expired-${safeIndex}`} label="Texto al expirar (opcional)" hint="Si queda vacío, la barra se oculta al llegar a 00:00:00:00.">
                    <Input id={`ann-expired-${safeIndex}`} value={activeItem.expiredText} maxLength={120} placeholder="Ej.: Últimas vacantes disponibles por consulta" onChange={(e): void => updateItem(safeIndex, { expiredText: e.target.value })} className={controlClassName} />
                  </FormField>
                )}

                {activeItem.kind === 'progress' && (
                  <div className="grid gap-4 sm:grid-cols-3">
                    <FormField id={`ann-prog-cur-${safeIndex}`} label="Valor actual">
                      <Input id={`ann-prog-cur-${safeIndex}`} type="number" min={0} value={activeItem.progress.current} onChange={(e): void => updateItem(safeIndex, { progress: { ...activeItem.progress, current: Number(e.target.value) || 0 } })} className={controlClassName} />
                    </FormField>
                    <FormField id={`ann-prog-tgt-${safeIndex}`} label="Meta">
                      <Input id={`ann-prog-tgt-${safeIndex}`} type="number" min={1} value={activeItem.progress.target} onChange={(e): void => updateItem(safeIndex, { progress: { ...activeItem.progress, target: Number(e.target.value) || 1 } })} className={controlClassName} />
                    </FormField>
                    <FormField id={`ann-prog-unit-${safeIndex}`} label="Unidad">
                      <Input id={`ann-prog-unit-${safeIndex}`} value={activeItem.progress.unit} maxLength={24} placeholder="vacantes" onChange={(e): void => updateItem(safeIndex, { progress: { ...activeItem.progress, unit: e.target.value } })} className={controlClassName} />
                    </FormField>
                  </div>
                )}

                {/* Single CTA */}
                <div className="grid gap-4 rounded-xl border border-border p-3 sm:grid-cols-2">
                  <FormField id={`ann-cta-label-${safeIndex}`} label="Botón CTA único (etiqueta)">
                    <Input id={`ann-cta-label-${safeIndex}`} value={activeItem.cta.label} maxLength={36} placeholder="Vacío: sin botón" onChange={(e): void => updateItem(safeIndex, { cta: { ...activeItem.cta, label: e.target.value } })} className={controlClassName} />
                  </FormField>
                  <FormField id={`ann-cta-href-${safeIndex}`} label="Destino (/ruta, #ancla o https://)">
                    <Input id={`ann-cta-href-${safeIndex}`} value={activeItem.cta.href} maxLength={300} placeholder="/contact" onChange={(e): void => updateItem(safeIndex, { cta: { ...activeItem.cta, href: e.target.value } })} className={controlClassName} />
                  </FormField>
                  <FormField id={`ann-cta-style-${safeIndex}`} label="Estilo de CTA">
                    <select id={`ann-cta-style-${safeIndex}`} value={activeItem.cta.style} onChange={(e): void => updateItem(safeIndex, { cta: { ...activeItem.cta, style: e.target.value as SiteAnnouncementItem['cta']['style'] } })} className={selectClass}>
                      {ANNOUNCEMENT_CTA_STYLES.map((st) => (
                        <option key={st.key} value={st.key}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </FormField>
                  <label className="flex items-center gap-2.5 self-end pb-2 text-sm text-foreground">
                    <Switch checked={activeItem.cta.openInNewTab} onCheckedChange={(openInNewTab): void => updateItem(safeIndex, { cta: { ...activeItem.cta, openInNewTab } })} />
                    Abrir en nueva pestaña
                  </label>
                </div>
              </fieldset>

              {/* Block 2: Appearance & Contrast */}
              <fieldset disabled={!canEdit} className="space-y-4 border-t border-border pt-4">
                <legend className="text-sm font-semibold text-foreground">2. Apariencia, colores y contraste WCAG AA</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField id={`ann-surface-${safeIndex}`} label="Tipo de fondo">
                    <select id={`ann-surface-${safeIndex}`} value={activeItem.surface} onChange={(e): void => updateItem(safeIndex, { surface: e.target.value as SiteAnnouncementItem['surface'] })} className={selectClass}>
                      {ANNOUNCEMENT_SURFACES.map((s) => (
                        <option key={s.key} value={s.key}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  {activeItem.surface === 'semantic' && (
                    <FormField id={`ann-tone-${safeIndex}`} label="Tono semántico">
                      <select id={`ann-tone-${safeIndex}`} value={activeItem.semanticTone} onChange={(e): void => updateItem(safeIndex, { semanticTone: e.target.value as SiteAnnouncementItem['semanticTone'] })} className={selectClass}>
                        {ANNOUNCEMENT_TONES.map((t) => (
                          <option key={t.key} value={t.key}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </FormField>
                  )}

                  <FormField id={`ann-bg-${safeIndex}`} label="Color de fondo personalizado">
                    <div className="flex items-center gap-2">
                      <input type="color" value={isHexColor(activeItem.bgColor) ? activeItem.bgColor : '#c4520a'} onChange={(e): void => updateItem(safeIndex, { bgColor: e.target.value })} className="h-10 w-12 shrink-0 rounded border border-border bg-background p-1" />
                      <Input id={`ann-bg-${safeIndex}`} value={activeItem.bgColor} maxLength={7} placeholder="Automático" onChange={(e): void => updateItem(safeIndex, { bgColor: e.target.value })} className={controlClassName} />
                    </div>
                  </FormField>

                  <FormField id={`ann-fg-${safeIndex}`} label="Color de texto personalizado">
                    <div className="flex items-center gap-2">
                      <input type="color" value={isHexColor(activeItem.textColor) ? activeItem.textColor : '#ffffff'} onChange={(e): void => updateItem(safeIndex, { textColor: e.target.value })} className="h-10 w-12 shrink-0 rounded border border-border bg-background p-1" />
                      <Input id={`ann-fg-${safeIndex}`} value={activeItem.textColor} maxLength={7} placeholder="Automático" onChange={(e): void => updateItem(safeIndex, { textColor: e.target.value })} className={controlClassName} />
                    </div>
                  </FormField>

                  <FormField id={`ann-align-${safeIndex}`} label="Alineación">
                    <select id={`ann-align-${safeIndex}`} value={activeItem.alignment} onChange={(e): void => updateItem(safeIndex, { alignment: e.target.value as SiteAnnouncementItem['alignment'] })} className={selectClass}>
                      <option value="center">Centrado</option>
                      <option value="split">Distribuido (izquierda / derecha)</option>
                    </select>
                  </FormField>

                  <FormField id={`ann-theme-${safeIndex}`} label="Tema">
                    <select id={`ann-theme-${safeIndex}`} value={activeItem.themeMode} onChange={(e): void => updateItem(safeIndex, { themeMode: e.target.value as SiteAnnouncementItem['themeMode'] })} className={selectClass}>
                      <option value="adaptive">Adaptativo (claro / oscuro)</option>
                      <option value="high_contrast">Alto contraste</option>
                    </select>
                  </FormField>
                </div>
              </fieldset>

              {/* Block 3: Behavior & Position */}
              <fieldset disabled={!canEdit} className="space-y-4 border-t border-border pt-4">
                <legend className="text-sm font-semibold text-foreground">3. Comportamiento y posición</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField id={`ann-pos-${safeIndex}`} label="Posición">
                    <select id={`ann-pos-${safeIndex}`} value={activeItem.kind === 'floating_bottom' ? 'bottom' : activeItem.position} disabled={activeItem.kind === 'floating_bottom'} onChange={(e): void => updateItem(safeIndex, { position: e.target.value as SiteAnnouncementItem['position'] })} className={selectClass}>
                      {ANNOUNCEMENT_POSITIONS.map((p) => (
                        <option key={p.key} value={p.key}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField id={`ann-scroll-${safeIndex}`} label="Comportamiento al hacer scroll">
                    <select id={`ann-scroll-${safeIndex}`} value={activeItem.scrollBehavior} onChange={(e): void => updateItem(safeIndex, { scrollBehavior: e.target.value as SiteAnnouncementItem['scrollBehavior'] })} className={selectClass}>
                      {ANNOUNCEMENT_SCROLLS.map((s) => (
                        <option key={s.key} value={s.key}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <label className="flex items-center gap-2.5 pt-2 text-sm text-foreground">
                    <Switch checked={activeItem.dismissible} onCheckedChange={(dismissible): void => updateItem(safeIndex, { dismissible })} />
                    Permitir cerrar (X)
                  </label>

                  <FormField id={`ann-dismiss-dur-${safeIndex}`} label="Duración del cierre">
                    <select id={`ann-dismiss-dur-${safeIndex}`} value={activeItem.dismissDuration} disabled={!activeItem.dismissible} onChange={(e): void => updateItem(safeIndex, { dismissDuration: e.target.value as SiteAnnouncementItem['dismissDuration'] })} className={selectClass}>
                      {ANNOUNCEMENT_DISMISS_DURATIONS.map((d) => (
                        <option key={d.key} value={d.key}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  {activeItem.kind === 'carousel' && (
                    <FormField id={`ann-rotate-${safeIndex}`} label="Segundos por mensaje (4–15)">
                      <Input id={`ann-rotate-${safeIndex}`} type="number" min={4} max={15} value={activeItem.rotationSeconds} onChange={(e): void => updateItem(safeIndex, { rotationSeconds: Number(e.target.value) || 5 })} className={controlClassName} />
                    </FormField>
                  )}
                </div>
              </fieldset>

              {/* Block 4: Scheduling & Segmentation */}
              <fieldset disabled={!canEdit} className="space-y-4 border-t border-border pt-4">
                <legend className="text-sm font-semibold text-foreground">4. Programación y segmentación</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField id={`ann-status-${safeIndex}`} label="Estado">
                    <select id={`ann-status-${safeIndex}`} value={activeItem.status} onChange={(e): void => updateItem(safeIndex, { status: e.target.value as SiteAnnouncementItem['status'] })} className={selectClass}>
                      {ANNOUNCEMENT_STATUSES.map((s) => (
                        <option key={s.key} value={s.key}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField id={`ann-priority-${safeIndex}`} label="Prioridad (0–1000)" hint="Mayor número gana empates dentro del mismo nivel.">
                    <Input id={`ann-priority-${safeIndex}`} type="number" min={0} max={1000} value={activeItem.priority} onChange={(e): void => updateItem(safeIndex, { priority: Number(e.target.value) || 0 })} className={controlClassName} />
                  </FormField>

                  <FormField id={`ann-start-${safeIndex}`} label="Inicio (opcional)">
                    <Input id={`ann-start-${safeIndex}`} type="datetime-local" value={activeItem.startAt} onChange={(e): void => updateItem(safeIndex, { startAt: e.target.value })} className={controlClassName} />
                  </FormField>

                  <FormField id={`ann-end-${safeIndex}`} label="Fin (obligatorio en programadas / countdown)">
                    <Input id={`ann-end-${safeIndex}`} type="datetime-local" value={activeItem.endAt} onChange={(e): void => updateItem(safeIndex, { endAt: e.target.value })} className={controlClassName} />
                  </FormField>

                  <FormField id={`ann-tz-${safeIndex}`} label="Zona horaria (IANA)">
                    <Input id={`ann-tz-${safeIndex}`} value={activeItem.timezone} placeholder={DEFAULT_ANNOUNCEMENT_TIMEZONE} onChange={(e): void => updateItem(safeIndex, { timezone: e.target.value })} className={controlClassName} />
                  </FormField>

                  <FormField id={`ann-utm-${safeIndex}`} label="Filtrar por utm_campaign (opcional)">
                    <Input id={`ann-utm-${safeIndex}`} value={activeItem.utmCampaign} maxLength={64} placeholder="Ej.: admision-2027" onChange={(e): void => updateItem(safeIndex, { utmCampaign: e.target.value })} className={controlClassName} />
                  </FormField>

                  <FormField id={`ann-device-${safeIndex}`} label="Dispositivo">
                    <select id={`ann-device-${safeIndex}`} value={activeItem.device} onChange={(e): void => updateItem(safeIndex, { device: e.target.value as SiteAnnouncementItem['device'] })} className={selectClass}>
                      {ANNOUNCEMENT_DEVICES.map((d) => (
                        <option key={d.key} value={d.key}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField id={`ann-audience-${safeIndex}`} label="Audiencia">
                    <select id={`ann-audience-${safeIndex}`} value={activeItem.audience} onChange={(e): void => updateItem(safeIndex, { audience: e.target.value as SiteAnnouncementItem['audience'] })} className={selectClass}>
                      {ANNOUNCEMENT_AUDIENCES.map((a) => (
                        <option key={a.key} value={a.key}>
                          {a.label}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField id={`ann-inc-${safeIndex}`} label="Incluir rutas (separadas por coma)" hint="Ej.: /, /contact, /news*">
                    <Input id={`ann-inc-${safeIndex}`} value={activeItem.includePaths.join(', ')} onChange={(e): void => updateItem(safeIndex, { includePaths: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })} className={controlClassName} />
                  </FormField>

                  <FormField id={`ann-exc-${safeIndex}`} label="Excluir rutas (separadas por coma)" hint="/auth/* y /dashboard/* se excluyen por defecto.">
                    <Input id={`ann-exc-${safeIndex}`} value={activeItem.excludePaths.join(', ')} onChange={(e): void => updateItem(safeIndex, { excludePaths: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })} className={controlClassName} />
                  </FormField>
                </div>

                {activeItem.kind === 'status' && (
                  <label className="flex items-center gap-2.5 text-sm text-foreground">
                    <Switch checked={activeItem.allowOnProtected} onCheckedChange={(allowOnProtected): void => updateItem(safeIndex, { allowOnProtected })} />
                    Mostrar alerta crítica incluso en rutas protegidas (/auth / /dashboard)
                  </label>
                )}
              </fieldset>
            </div>
          )}
        </div>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
};
