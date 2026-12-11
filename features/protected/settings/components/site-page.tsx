'use client';

import { useMemo, useState, type JSX, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter, useSelectedLayoutSegment } from 'next/navigation';
import { Eye, Image as ImageIcon, RotateCcw, Layers, LayoutTemplate, Lock, Megaphone, Menu, Palette, Phone, Share2, Sparkles, Type, Video, WandSparkles } from 'lucide';
import type { IconInput } from 'morphicons/react';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { MorphIcon } from '@/components/ui/morph-icon';
import { Textarea } from '@/components/ui/textarea';
import { AcademicPage, LoadError, PageSkeleton, controlClassName } from '@/features/protected/academic/components/academic-ui';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import { useWorkspace } from '@/features/protected/dashboard/hooks/use-workspace';
import type { InstitutionType } from '@/features/protected/dashboard/types';
import { cloudinarySized, isHexColor } from '@/lib/brand';
import { BENEFIT_ICONS, buildDemoSiteShowcasePreset, SITE_HERO_LIMITS, SITE_SECTION_KEYS } from '@/lib/site-sections';
import type { PreviewFocus } from '@/lib/site-preview';
import { countHiddenActiveTokens, resolveCustomizationLevel } from '@/lib/site-design-tokens';
import type { SiteBackgroundStyle } from '@/lib/types';
import { cn } from '@/lib/utils';
import { SOCIAL_NETWORKS } from '@/lib/social-networks';
import { useGetSite } from '../hooks/use-get-site';
import { useIsWideScreen } from '../hooks/use-is-wide-screen';
import { useSaveSite } from '../hooks/use-save-site';
import { SiteAnnouncementBarEditor } from './site-announcement-bar-editor';
import { SiteCustomizationLevelSelector } from './site-customization-level';
import { SiteHeroTypeEditor, SiteSectionsLayoutBar, SiteStyleAndBackgroundEditor } from './site-design-editor';
import { SiteDesignTokensEditor } from './site-design-tokens-editor';
import { SiteHeroField } from './site-hero-field';
import { SiteHeroShowcaseEditor } from './site-hero-showcase-editor';
import { SiteImageUploadButton } from './site-image-upload-button';
import { SiteLivePreview } from './site-live-preview';
import { SiteVideoField } from './site-video-field';
import { previewSiteOf } from '../lib/section-preview-site';
import { SiteSectionsEditor } from './site-sections-editor';
import { SitePopupsTab } from './site-popups-tab';
import { SiteAboutEditor } from './site-about-editor';
import { SiteGradientMarksEditor } from './site-gradient-marks-editor';
import { SiteHeaderEditor } from './site-header-editor';
import { SITE_SETTINGS_SECTIONS, SiteSettingsNav, siteSectionLabel, siteSettingsHref } from './site-settings-nav';
import { SiteSettingsSummary } from './site-settings-summary';
import { SiteTemplatesSheet } from './site-templates-sheet';
import type { Site, SiteSectionStatus, SiteSettingsSection, SiteSettingsView, SiteSummaryRow, SiteTemplateValues, SiteValues } from '../types';

type TextKey = Exclude<keyof SiteValues, 'highlights' | 'hero' | 'sections' | 'design'>;
interface TextField {
  key: TextKey;
  label: string;
  placeholder: string;
  max: number;
  hint?: string;
  wide?: boolean;
  inputMode?: 'url' | 'email' | 'tel' | 'numeric';
  // A compact textarea that keeps line breaks (the API keeps them too)
  multiline?: boolean;
  // Image address that may also be uploaded from the computer (optimized to WebP); value is the longest side kept
  uploadMaxDimension?: number;
}

const identity: TextField[] = [
  { key: 'displayName', label: 'Nombre que se muestra', placeholder: 'Ej.: CEBA Joseph Lister', max: 120, hint: 'En la barra superior, el panel, la pestaña del navegador y los carnés.' },
  { key: 'tagline', label: 'Lema corto', placeholder: 'Ej.: CEBA Privado Virtual', max: 120, hint: 'Admite *asteriscos* para resaltar palabras en la portada; la pestaña del navegador lo muestra sin ellos.' },
  { key: 'description', label: 'Descripción', placeholder: 'Una o dos líneas sobre la institución, para buscadores y la portada', max: 300, wide: true, hint: 'Admite *asteriscos* para resaltar palabras en la portada; los buscadores la reciben sin ellos.' },
];
const images: TextField[] = [
  { key: 'logoUrl', label: 'URL del logo', placeholder: 'https://res.cloudinary.com/…/escudo.png', max: 500, inputMode: 'url', hint: 'Pega la dirección (Cloudinary u otra https) o usa «Subir imagen»: se convierte a WebP sin perder calidad. Ideal: cuadrado con fondo transparente (512 × 512). También se usa como ícono de la pestaña.', wide: true, uploadMaxDimension: 1024 },
];
const contact: TextField[] = [
  { key: 'phone', label: 'Teléfono', placeholder: 'Ej.: (066) 31 2345', max: 40, inputMode: 'tel' },
  { key: 'whatsappNumber', label: 'WhatsApp', placeholder: '51 y 9 dígitos, ej.: 51987654321', max: 20, inputMode: 'numeric', hint: 'Vacío: no se muestra el botón de WhatsApp.' },
  { key: 'whatsappMessage', label: 'Mensaje inicial de WhatsApp', placeholder: 'Hola, quisiera información sobre la matrícula.', max: 200, wide: true },
  { key: 'emailInfo', label: 'Correo de informes y admisión', placeholder: 'informes@…', max: 160, inputMode: 'email' },
  { key: 'emailSupport', label: 'Correo de soporte', placeholder: 'soporte@…', max: 160, inputMode: 'email' },
  { key: 'emailPrivacy', label: 'Correo de privacidad (datos personales)', placeholder: 'privacidad@…', max: 160, inputMode: 'email' },
  { key: 'address', label: 'Dirección', placeholder: 'Ej.: Asoc. Señor de los Milagros Mz. L Lt. 1, Carmen Alto', max: 200 },
  { key: 'city', label: 'Ciudad', placeholder: 'Ej.: Ayacucho, Perú', max: 120 },
  { key: 'mapsUrl', label: 'Enlace de Google Maps', placeholder: 'https://maps.app.goo.gl/…', max: 500, inputMode: 'url', hint: 'Activa el botón «Ver en Google Maps» en el pie de página y en Contacto.' },
];
const social: TextField[] = SOCIAL_NETWORKS.map(({ key, label, placeholder }) => ({ key, label, placeholder, max: 300, inputMode: 'url' }));
const cover: TextField[] = [
  { key: 'heroBadge', label: 'Etiqueta', placeholder: 'Ej.: CEBA Privado Virtual · Ayacucho', max: 80, hint: 'Admite *asteriscos* para resaltar palabras.' },
  { key: 'heroTitle', label: 'Título', placeholder: 'Ej.: Termina tu *secundaria*, a tu ritmo y desde casa.', max: 120, hint: 'Palabras reales separadas por espacios (sin repetir letras seguidas). Marca palabras con *asteriscos* para pintarlas con los colores de la marca.' },
  { key: 'heroSubtitle', label: 'Subtítulo', placeholder: 'Ej.: Educación Básica Alternativa, ciclo Avanzado, 1.° a 4.° grado.', max: 300, wide: true, multiline: true, hint: 'Puedes usar saltos de línea para separar ideas cortas (la portada dividida y la del estilo Vistoso los respetan). Marca palabras con *asteriscos* para resaltarlas.' },
];

const isCoverErrorKey = (key: string): boolean => key === 'heroBadge' || key === 'heroTitle' || key === 'heroSubtitle' || key === 'highlights' || key.startsWith('hero.');

// Fields edited under «Identidad»; any other plain field (contact, social) lives under «Contacto y redes»
const IDENTITY_KEYS = new Set(['displayName', 'tagline', 'description', 'logoUrl', 'primaryColor', 'accentColor']);

// Side-menu page where the field behind a validation error is edited, so the menu can flag it and point there
const sectionOfErrorKey = (key: string): SiteSettingsSection => {
  if (key.startsWith('design.popup') || key.startsWith('design.announcementBar')) return 'notices';
  if (key.startsWith('design.about')) return 'about';
  if (key.startsWith('sections.') || key.startsWith('design.sectionStyles')) return 'sections';
  if (isCoverErrorKey(key)) return 'cover';
  if (key === 'design' || key.startsWith('design.')) return 'appearance';
  if (IDENTITY_KEYS.has(key)) return 'identity';
  return 'contact';
};

// Part of the home each page edits, so the live preview scrolls there
const SECTION_FOCUS: Record<SiteSettingsView, PreviewFocus> = { summary: 'top', identity: 'top', contact: 'bottom', cover: 'top', sections: 'sections', about: 'top', notices: 'top', appearance: 'top' };

// The values each page edits, to tell which pages hold unsaved changes. Variants are split by what they change: the
// cover's under Portada, the page background under Apariencia, the rest (block layouts) under Secciones
const SECTION_SLICES: Record<SiteSettingsSection, (v: SiteValues) => unknown> = {
  identity: (v) => [v.displayName, v.tagline, v.description, v.logoUrl, v.primaryColor, v.accentColor],
  contact: (v) => [v.phone, v.whatsappNumber, v.whatsappMessage, v.emailInfo, v.emailSupport, v.emailPrivacy, v.address, v.city, v.mapsUrl, v.facebookUrl, v.instagramUrl, v.youtubeUrl, v.tiktokUrl],
  cover: (v) => [v.heroBadge, v.heroTitle, v.heroSubtitle, v.highlights, v.hero, v.design.variants.hero],
  sections: (v) => [v.sections, v.design.order, v.design.sectionStyles, { ...v.design.variants, hero: undefined, background: undefined }],
  about: (v) => v.design.about ?? null,
  notices: (v) => [v.design.announcementBar, v.design.popup ?? null],
  appearance: (v) => [v.design.style, v.design.sectionRadius, v.design.customizationLevel ?? null, v.design.tokens ?? null, v.design.header ?? null, v.design.gradientMarks ?? null, v.design.variants.background],
};

// Essentials a page still lacks, in the visitor's words; empty means complete. Pages about optional extras (notices,
// look) have no essentials and never count as complete
const missingOf = (section: SiteSettingsSection, v: SiteValues, site: Site, canDesign: boolean): string[] => {
  const missing = (pairs: Array<[boolean, string]>): string[] => pairs.filter(([ok]) => !ok).map(([, label]) => label);
  switch (section) {
    case 'identity':
      return missing([
        [Boolean(v.displayName.trim()), 'nombre'],
        [Boolean(v.description.trim()), 'descripción'],
        [!canDesign || Boolean(v.logoUrl.trim()), 'logo'],
      ]);
    case 'contact':
      return missing([
        [Boolean(v.phone.trim() || v.whatsappNumber.trim()), 'teléfono o WhatsApp'],
        [Boolean(v.emailInfo.trim()), 'correo de informes'],
        [Boolean(v.address.trim()), 'dirección'],
      ]);
    case 'cover':
      return missing([
        [Boolean(site.heroImage), 'imagen de portada'],
        [Boolean(v.heroTitle.trim()), 'título de portada'],
      ]);
    case 'sections':
      return missing([[SITE_SECTION_KEYS.some((k) => v.sections[k].enabled), 'al menos una sección activa']]);
    case 'about':
      return missing([[Boolean(v.design.about?.enabled), 'publicar la página Nosotros']]);
    default:
      return [];
  }
};

// Pages without essentials: they only describe where they stand in the summary
const OPTIONAL_SECTIONS = new Set<SiteSettingsSection>(['notices', 'appearance']);

// Current state of an optional page, as one line for the summary
const optionalNoteOf = (section: SiteSettingsSection, v: SiteValues): string | undefined => {
  if (section === 'notices') {
    const bar = v.design.announcementBar;
    return bar.enabled && bar.items.length ? `Barra de avisos activa con ${bar.items.length} ${bar.items.length === 1 ? 'mensaje' : 'mensajes'}.` : 'Barra de avisos apagada.';
  }
  if (section === 'appearance') {
    const level = resolveCustomizationLevel(v.design.customizationLevel);
    return `Nivel de personalización: ${level === 'basic' ? 'básico' : level === 'intermediate' ? 'intermedio' : 'avanzado'}.`;
  }
  return undefined;
};

const ALL_SECTIONS = Object.keys(SECTION_SLICES) as SiteSettingsSection[];

// Remembers whether the platform pinned the preview beside the form, between visits of this browser
const DOCK_STORAGE_KEY = 'site-settings:preview-docked';
const readDocked = (): boolean => (typeof window === 'undefined' ? true : window.localStorage.getItem(DOCK_STORAGE_KEY) !== '0');

// Card with an icon, a title and a short explanation of where its fields show up on the public site
const Section = ({ id, icon, title, description, children }: { id: string; icon: IconInput; title: string; description: string; children: ReactNode }): JSX.Element => (
  <section aria-labelledby={id} className="rounded-2xl border border-border bg-background p-5 md:p-6">
    <header className="flex items-start gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand" aria-hidden="true">
        <MorphIcon icon={icon} size={16} />
      </span>
      <div className="min-w-0 flex-1">
        <h2 id={id} className="text-base font-semibold text-foreground">
          {title}
        </h2>
        <p className="mt-0.5 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
    </header>
    <div className="mt-6">{children}</div>
  </section>
);

// One page of the side menu. Every page stays mounted (only hidden) so switching keeps the inner UI state
const Panel = ({ section, active, children }: { section: SiteSettingsView; active: SiteSettingsView; children: ReactNode }): JSX.Element => (
  <div id={`site-panel-${section}`} hidden={active !== section} className={cn('space-y-6', active !== section && 'hidden')}>
    {children}
  </div>
);

const IS_DEV_DEMO_ENABLED = process.env.NODE_ENV !== 'production';

// canDesign (the platform superadmin) adds the logo, the colors and the design of the site; dirección never sees them.
// The form is split into side-menu pages by what the visitor sees (identity, contact, home page, pages, notices, look)
// The open page comes from the URL (one route per page, see SitePage), so a save, a discard or a shared link keep it
const SiteForm = ({ site, type, canEdit, canDesign, active, onSaved, onDiscard }: { site: Site; type: InstitutionType; canEdit: boolean; canDesign: boolean; active: SiteSettingsView; onSaved: () => void; onDiscard: () => void }): JSX.Element => {
  const router = useRouter();
  const { values, errors, isPending, setField, submit } = useSaveSite({ site, type, canDesign, onSaved });
  const slug = useInstitutionSlug();
  // The form as loaded; it starts again (remounts) after every save or discard, so this is the saved state
  const [initial] = useState(values);
  const isWide = useIsWideScreen();
  const [dockedChoice, setDockedChoice] = useState(readDocked);
  const docked = isWide && dockedChoice;
  const setDocked = (next: boolean): void => {
    setDockedChoice(next);
    window.localStorage.setItem(DOCK_STORAGE_KEY, next ? '1' : '0');
  };
  const [demoLoadedNotice, setDemoLoadedNotice] = useState(false);
  // The template just applied (for the notice that it is not published yet) and the design it replaced, for Deshacer
  const [appliedTemplate, setAppliedTemplate] = useState<{ name: string; previous: SiteTemplateValues } | null>(null);

  const setDesign = (next: SiteTemplateValues): void => {
    (Object.keys(next) as Array<keyof SiteTemplateValues>).forEach((k) => {
      setField(k, next[k] as never);
    });
  };

  // Puts a saved template's design into the form (identity and contact stay); Guardar sitio web publishes it
  const applyTemplate = (next: SiteTemplateValues, name: string): void => {
    const previous: SiteTemplateValues = { primaryColor: values.primaryColor, accentColor: values.accentColor, heroBadge: values.heroBadge, heroTitle: values.heroTitle, heroSubtitle: values.heroSubtitle, highlights: values.highlights, hero: values.hero, sections: values.sections, design: values.design };
    setDesign(next);
    // A second template in a row still undoes to the design from before the first one
    setAppliedTemplate((cur) => ({ name, previous: cur?.previous ?? previous }));
  };

  // Puts back the design the template replaced; other edits made since are kept
  const undoTemplate = (): void => {
    if (!appliedTemplate) return;
    setDesign(appliedTemplate.previous);
    setAppliedTemplate(null);
  };

  // Fills the whole form with sample data (dev only), so every block of the public site can be seen at once
  const loadDemoData = (): void => {
    const preset = buildDemoSiteShowcasePreset({
      displayName: '',
      tagline: values.tagline,
      description: values.description,
      logoUrl: values.logoUrl,
      primaryColor: values.primaryColor,
      accentColor: values.accentColor,
      phone: values.phone,
      whatsappNumber: values.whatsappNumber,
      address: values.address,
      city: values.city,
      mapsUrl: values.mapsUrl,
      emailInfo: values.emailInfo,
      emailSupport: values.emailSupport,
      emailPrivacy: values.emailPrivacy,
      type,
    });
    (Object.keys(preset) as Array<keyof typeof preset>).forEach((k) => {
      setField(k, preset[k] as never);
    });
    setDemoLoadedNotice(true);
  };
  // Plain text field (input, textarea or image address with upload) bound to the form values
  const field = ({ key, label, placeholder, max, hint, wide, inputMode, multiline, uploadMaxDimension }: TextField): JSX.Element => (
    <div key={key} className={wide ? 'sm:col-span-2' : undefined}>
      <FormField id={`site-${key}`} label={label} hint={hint} error={errors[key]}>
        {multiline ? (
          <Textarea id={`site-${key}`} value={values[key]} placeholder={placeholder} maxLength={max} rows={3} disabled={!canEdit} onChange={(e): void => setField(key, e.target.value)} aria-invalid={Boolean(errors[key])} className={cn(controlClassName, 'min-h-0 resize-y')} />
        ) : uploadMaxDimension ? (
          // Image address: the pasted URL (Cloudinary…) stays editable and the upload button fills it with the WebP
          <div className="flex items-center gap-2">
            <Input id={`site-${key}`} value={values[key]} placeholder={placeholder} maxLength={max} disabled={!canEdit} inputMode={inputMode} onChange={(e): void => setField(key, e.target.value)} aria-invalid={Boolean(errors[key])} className={cn(controlClassName, 'min-w-0 flex-1')} />
            {canEdit && <SiteImageUploadButton label={label.replace(/^URL del? /i, '').toLowerCase()} maxDimension={uploadMaxDimension} onUploaded={(url): void => setField(key, url)} />}
          </div>
        ) : (
          <Input id={`site-${key}`} value={values[key]} placeholder={placeholder} maxLength={max} disabled={!canEdit} inputMode={inputMode} onChange={(e): void => setField(key, e.target.value)} aria-invalid={Boolean(errors[key])} className={controlClassName} />
        )}
      </FormField>
    </div>
  );
  // Color picker plus the hex text, kept in sync
  const colorField = (key: 'primaryColor' | 'accentColor', label: string, hint: string): JSX.Element => (
    <FormField id={`site-${key}`} label={label} hint={hint} error={errors[key]}>
      <div className="flex items-center gap-2">
        <input type="color" aria-label={`${label}: selector`} value={isHexColor(values[key]) ? values[key] : '#000000'} disabled={!canEdit} onChange={(e): void => setField(key, e.target.value)} className="h-10 w-12 shrink-0 cursor-pointer rounded-md border border-border bg-background p-1 disabled:cursor-not-allowed" />
        <Input id={`site-${key}`} value={values[key]} placeholder="#rrggbb" maxLength={7} disabled={!canEdit} onChange={(e): void => setField(key, e.target.value)} aria-invalid={Boolean(errors[key])} className={controlClassName} />
      </div>
    </FormField>
  );
  const coverBasicFields: JSX.Element = (
    <>
      <fieldset className="grid gap-4 sm:grid-cols-2" disabled={!canEdit}>
        {cover.map(field)}
      </fieldset>
      <fieldset className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" disabled={!canEdit}>
        <legend className="mb-1 text-sm font-semibold text-foreground">Destacados (hasta {SITE_HERO_LIMITS.highlights})</legend>
        <p className="-mt-1 mb-1 text-xs text-muted-foreground sm:col-span-2 xl:col-span-4">La portada de fondo completo muestra los tres primeros; la dividida los muestra como tarjetas con su ícono (opcional).</p>
        {values.highlights.map(
          (h, i): JSX.Element => (
            <div key={i} className="space-y-2 rounded-xl border border-border p-3">
              <Input aria-label={`Destacado ${i + 1}: título`} value={h.title} placeholder="Ej.: 100 % virtual" maxLength={40} disabled={!canEdit} onChange={(e): void => setField('highlights', values.highlights.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} className={controlClassName} />
              <Input aria-label={`Destacado ${i + 1}: texto`} value={h.text} placeholder="Ej.: clases en vivo desde el celular o la PC" maxLength={120} disabled={!canEdit} onChange={(e): void => setField('highlights', values.highlights.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} className={controlClassName} />
              <select aria-label={`Destacado ${i + 1}: ícono (opcional)`} value={h.icon} disabled={!canEdit} onChange={(e): void => setField('highlights', values.highlights.map((x, j) => (j === i ? { ...x, icon: e.target.value } : x)))} className={cn(controlClassName, 'h-10 w-full rounded-md border border-input bg-transparent px-2 text-sm')}>
                <option value="">Sin ícono</option>
                {BENEFIT_ICONS.map(({ key, label }) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          ),
        )}
        {errors.highlights && <p className="text-sm text-destructive sm:col-span-2 xl:col-span-4">{errors.highlights}</p>}
      </fieldset>
    </>
  );
  // Editor of the split cover (promo, main button, media); shared by both roles, only its framing changes
  const showcaseEditor = (collapsible: boolean): JSX.Element => (
    <SiteHeroShowcaseEditor
      hero={values.hero}
      coverText={{ badge: values.heroBadge, title: values.heroTitle, subtitle: values.heroSubtitle }}
      highlights={values.highlights}
      whatsappNumber={values.whatsappNumber}
      displayName={values.displayName}
      tagline={values.tagline}
      logoUrl={values.logoUrl}
      primaryColor={values.primaryColor}
      accentColor={values.accentColor}
      backgroundVariant={(values.design.variants.background as SiteBackgroundStyle | undefined) ?? 'grid'}
      type={type}
      canEdit={canEdit}
      inUse
      collapsible={collapsible}
      errors={errors}
      onChange={(next): void => setField('hero', next)}
      onCoverTextChange={(patch): void => {
        if (patch.badge !== undefined) setField('heroBadge', patch.badge);
        if (patch.title !== undefined) setField('heroTitle', patch.title);
        if (patch.subtitle !== undefined) setField('heroSubtitle', patch.subtitle);
      }}
      onHighlightsChange={(next): void => setField('highlights', next)}
      onWhatsappNumberChange={(next): void => setField('whatsappNumber', next)}
    />
  );
  const primary = isHexColor(values.primaryColor) ? values.primaryColor : '';
  const accent = isHexColor(values.accentColor) ? values.accentColor : primary;
  const logo = HTTPS_URL.test(values.logoUrl) ? values.logoUrl : '';
  const errorKeys = Object.keys(errors).filter((k) => Boolean(errors[k]));
  // The vivid style draws its own cover from the cover texts and highlights, so the split cover's editor stays out
  const isSplitHero = values.design.variants.hero === 'split_showcase' && values.design.style !== 'vivid';
  const customizationLevel = resolveCustomizationLevel(values.design.customizationLevel);
  const hiddenTokenCount = countHiddenActiveTokens(values.design.tokens, customizationLevel);
  const errorSections = new Set(errorKeys.map(sectionOfErrorKey));
  // Pages whose values differ from the saved ones (compared as JSON: plain data only)
  const dirtySections = useMemo((): Set<SiteSettingsSection> => new Set(ALL_SECTIONS.filter((k) => JSON.stringify(SECTION_SLICES[k](values)) !== JSON.stringify(SECTION_SLICES[k](initial)))), [values, initial]);
  // An error outranks unsaved changes, which outrank "filled in"
  const statuses = Object.fromEntries(
    ALL_SECTIONS.map((k): [SiteSettingsSection, SiteSectionStatus] => [
      k,
      errorSections.has(k) ? 'error' : dirtySections.has(k) ? 'dirty' : !OPTIONAL_SECTIONS.has(k) && missingOf(k, values, site, canDesign).length === 0 ? 'complete' : 'none',
    ]),
  ) as Record<SiteSettingsSection, SiteSectionStatus>;
  // Rows of the summary, in menu order; platform-only pages are left out for dirección
  const summaryRows = SITE_SETTINGS_SECTIONS.filter((s) => canDesign || !s.platformOnly).map(
    ({ key }): SiteSummaryRow => ({ section: key, status: statuses[key], missing: missingOf(key, values, site, canDesign), optional: OPTIONAL_SECTIONS.has(key), note: optionalNoteOf(key, values) }),
  );
  // A platform-only page opened by its URL without the platform role: nothing to edit there
  const lockedView = SITE_SETTINGS_SECTIONS.some((s) => s.key === active && s.platformOnly) && !canDesign;
  // First other page holding an error, to point the editor there after a failed save
  const otherErrorSection: SiteSettingsSection | null = [...errorSections].find((s) => s !== active) ?? null;
  // Runs when a menu or summary link is clicked (the link changes the route): on phones the menu sits above the form,
  // so bring the new page into view
  const scrollToTop = (): void => {
    document.getElementById('site-settings-top')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  // For buttons that are not links (the error notices): change the route, then scroll
  const select = (view: SiteSettingsView): void => {
    router.push(siteSettingsHref(view), { scroll: false });
    scrollToTop();
  };

  return (
    <form
      id="site-settings-top"
      className={cn('grid scroll-mt-20 gap-6 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:items-start', docked ? 'lg:grid-cols-[13.5rem_minmax(0,1fr)_minmax(24rem,36%)]' : 'max-w-6xl')}
      onSubmit={(e): void => {
        e.preventDefault();
        submit();
      }}
    >
      <SiteSettingsNav
        active={active}
        canDesign={canDesign}
        statuses={statuses}
        onSelect={scrollToTop}
        footer={
          canEdit && canDesign && IS_DEV_DEMO_ENABLED ? (
            <button type="button" onClick={loadDemoData} className="btn-alt h-8 w-full justify-center px-3 text-xs">
              <MorphIcon icon={WandSparkles} size={13} />
              Cargar datos de prueba
            </button>
          ) : undefined
        }
      />

      <div className="min-w-0 space-y-6">
        {otherErrorSection && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <span>Hay errores por corregir en «{siteSectionLabel(otherErrorSection)}».</span>
            <button type="button" onClick={(): void => select(otherErrorSection)} className="font-semibold underline underline-offset-4 hover:opacity-80">
              Ir a {siteSectionLabel(otherErrorSection)}
            </button>
          </div>
        )}

        {demoLoadedNotice && (
          <p className="rounded-xl border border-brand/30 bg-brand-soft px-4 py-2.5 text-xs font-medium text-foreground">
            Datos de prueba cargados en el formulario (incluye WhatsApp, ubicación de Google Maps, textos, íconos, videos y secciones). Haz clic en <strong>Guardar sitio web</strong> para aplicarlos en <code>/</code>.
          </p>
        )}

        {appliedTemplate && (
          <div role="status" className="flex flex-wrap items-center gap-3 rounded-xl border border-brand/30 bg-brand-soft px-4 py-2.5 text-xs font-medium text-foreground">
            <p className="min-w-0 flex-1">
              Plantilla «{appliedTemplate.name}» aplicada al formulario. Revisa la vista previa y haz clic en <strong>Guardar sitio web</strong> para publicarla.
            </p>
            <button type="button" onClick={undoTemplate} className="btn-alt h-8 shrink-0 bg-background px-3 text-xs">
              Deshacer
            </button>
          </div>
        )}

        <Panel section="summary" active={active}>
          <SiteSettingsSummary rows={summaryRows} onSelect={scrollToTop} />
        </Panel>

        {lockedView && (
          <p className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">
            <MorphIcon icon={Lock} size={14} />
            «{siteSectionLabel(active as SiteSettingsSection)}» lo configura la plataforma.
            <Link href={siteSettingsHref('summary')} className="font-semibold text-foreground underline underline-offset-4">
              Ver el resumen
            </Link>
          </p>
        )}

        {/* ── General ── */}
        <Panel section="identity" active={active}>
          <Section id="site-identity" icon={Type} title="Nombre y lema" description="Cómo se presenta la institución en el sitio público, el panel, la pestaña del navegador y los carnés.">
            <fieldset className="grid gap-4 sm:grid-cols-2" disabled={!canEdit}>
              {identity.map(field)}
            </fieldset>
          </Section>

          {canDesign ? (
            <Section id="site-brand" icon={Palette} title="Logo y colores" description="El escudo y los colores de la marca. Si los dejas vacíos, el sitio usa los de la plataforma.">
              <fieldset className="grid gap-4 sm:grid-cols-[8rem_1fr]" disabled={!canEdit}>
                <div className="flex aspect-square items-center justify-center rounded-xl border border-dashed border-border bg-surface p-3">
                  {logo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- preview of an external URL being typed
                    <img src={cloudinarySized(logo, 256)} alt="Vista previa del logo" className="size-full object-contain" />
                  ) : (
                    <span className="text-center text-xs text-muted-foreground">Sin logo: se usa el de la plataforma</span>
                  )}
                </div>
                <div>{images.map(field)}</div>
              </fieldset>

              <div className="mt-6 border-t border-border pt-6">
                <fieldset className="grid gap-4 sm:grid-cols-2" disabled={!canEdit}>
                  {colorField('primaryColor', 'Color principal', 'Vacío: se mantienen los colores de la plataforma.')}
                  {colorField('accentColor', 'Color de acento', 'Opcional: si lo dejas vacío se deriva del principal.')}
                </fieldset>
                {primary && (
                  <div className="mt-5 flex flex-wrap items-center gap-4 rounded-xl border border-border bg-surface p-4" aria-label="Vista previa de los colores">
                    <span className="inline-flex h-10 items-center rounded-full px-5 text-sm font-semibold text-white" style={{ background: primary }}>
                      Ingresar a la plataforma
                    </span>
                    <span className="text-2xl font-semibold" style={{ backgroundImage: `linear-gradient(124deg, ${primary} 30%, ${accent})`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>
                      {values.displayName || 'Nombre de la institución'}
                    </span>
                  </div>
                )}
              </div>
            </Section>
          ) : (
            <p className="flex items-center gap-2 rounded-xl border border-dashed border-border px-4 py-3 text-xs text-muted-foreground">
              <MorphIcon icon={Lock} size={13} />
              El logo y los colores de la marca los configura la plataforma.
            </p>
          )}
        </Panel>

        <Panel section="contact" active={active}>
          <Section id="site-contact" icon={Phone} title="Contacto y ubicación" description="Aparece en la página de contacto, el pie de página, el botón de WhatsApp y los carnés.">
            <fieldset className="grid gap-4 sm:grid-cols-2" disabled={!canEdit}>
              {contact.map(field)}
            </fieldset>
          </Section>

          <Section id="site-social" icon={Share2} title="Redes sociales" description="Botones flotantes junto al de WhatsApp y en el pie de página. Pega el enlace de cada perfil; la red que dejes vacía no se muestra.">
            <fieldset className="grid gap-4 sm:grid-cols-2" disabled={!canEdit}>
              {social.map(field)}
            </fieldset>
          </Section>
        </Panel>

        {/* ── Página de inicio ── */}
        <Panel section="cover" active={active}>
          <Section id="site-images" icon={ImageIcon} title="Imagen de portada" description="La foto grande del inicio. Se sube aquí mismo y se guarda en el servidor de la plataforma.">
            <SiteHeroField heroImage={site.heroImage} canEdit={canEdit} siteSaved={Boolean(site.updatedAt)} onDone={onSaved} />
            {canDesign && values.design.style !== 'vivid' && <p className="mt-4 text-xs text-muted-foreground">¿Quieres un video de portada? Se activa al elegir el estilo «Vistoso» en Apariencia.</p>}
          </Section>

          {values.design.style === 'vivid' && (
            <Section id="site-video" icon={Video} title="Video de portada" description="Opcional. Se reproduce sin sonido sobre la foto en computadoras; en celulares se ve la foto.">
              <SiteVideoField heroVideo={site.heroVideo} canEdit={canEdit} siteSaved={Boolean(site.updatedAt)} onDone={onSaved} />
            </Section>
          )}

          {canDesign ? (
            <Section id="site-hero-design" icon={Sparkles} title="Tipo de portada y textos" description="Elige portada de fondo completo o dividida con multimedia, y escribe sus textos, destacados y botones.">
              <SiteHeroTypeEditor
                design={values.design}
                canEdit={canEdit}
                coverHeroSlot={
                  <div className="mt-5 rounded-2xl border border-border bg-surface/50 p-4 sm:p-5">
                    <div className="mb-4">
                      <h3 className="text-sm font-semibold text-foreground">Textos de portada y destacados</h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">Textos sobre la imagen de portada y tarjetas destacadas. Si los dejas vacíos se usan el nombre, el lema y la descripción de «Identidad».</p>
                    </div>
                    {coverBasicFields}
                  </div>
                }
                splitShowcaseSlot={showcaseEditor(false)}
                onChange={(next): void => setField('design', next)}
              />
            </Section>
          ) : (
            <Section id="site-cover" icon={Sparkles} title="Textos de portada" description="Textos sobre la imagen de portada. Si los dejas vacíos se usan el nombre, el lema y la descripción de «Identidad».">
              {coverBasicFields}
              {isSplitHero && showcaseEditor(true)}
            </Section>
          )}
        </Panel>

        <Panel section="sections" active={active}>
          <Section id="site-sections" icon={Layers} title="Secciones de la página de inicio" description="Los bloques que siguen a la portada. Empiezan con textos sugeridos para este tipo de institución: ajústalos, apágalos, cámbialos de orden o vuelve a los valores por defecto.">
            <div className="space-y-6">
              {canDesign && customizationLevel !== 'basic' && (
                <SiteSectionsLayoutBar design={values.design} type={type} canEdit={canEdit} error={errors['design.variants']} onChange={(next): void => setField('design', next)} />
              )}
              <SiteSectionsEditor
                sections={values.sections}
                style={values.design.style}
                type={type}
                canEdit={canEdit}
                errors={errors}
                structureVariant={values.design.variants.structure}
                onStructureVariantChange={canDesign ? (v): void => setField('design', { ...values.design, variants: { ...values.design.variants, structure: v } }) : undefined}
                onChange={(next): void => setField('sections', next)}
                visual={
                  canDesign && customizationLevel === 'advanced'
                    ? { design: values.design, previewSite: (k) => previewSiteOf(values, type, k, slug), onDesignChange: (next): void => setField('design', next) }
                    : undefined
                }
              />
            </div>
          </Section>
        </Panel>

        {canDesign && (
          <>
            {/* ── Páginas ── */}
            <Panel section="about" active={active}>
              <SiteAboutEditor about={values.design.about} displayName={values.displayName} canEdit={canEdit} error={errors['design.about']} onChange={(about): void => setField('design', { ...values.design, about })} />
            </Panel>

            {/* ── Comunicación: the top bar and the home pop-up, both short messages to visitors ── */}
            <Panel section="notices" active={active}>
              <Section id="site-announcement-bar" icon={Megaphone} title="Barra de avisos" description="Mensajes breves en la parte superior del sitio (o flotantes), con horario programado y datos de la institución enlazados.">
                <SiteAnnouncementBarEditor
                  bar={values.design.announcementBar}
                  siteValues={values}
                  type={type}
                  canEdit={canEdit}
                  error={errors['design.announcementBar']}
                  onChange={(announcementBar): void => setField('design', { ...values.design, announcementBar })}
                />
              </Section>
              <SitePopupsTab
                popup={values.design.popup}
                canEdit={canEdit}
                error={errors['design.popup']}
                primaryColor={values.primaryColor}
                displayName={values.displayName}
                // undefined is not sent, so saving goes back to the original look
                onChange={(popup): void => setField('design', { ...values.design, popup })}
              />
            </Panel>

            {/* ── Diseño: the look of the whole site ── */}
            <Panel section="appearance" active={active}>
              <SiteCustomizationLevelSelector value={customizationLevel} hiddenCount={hiddenTokenCount} canEdit={canEdit} onChange={(next): void => setField('design', { ...values.design, customizationLevel: next })} />

              <Section id="site-theme" icon={Palette} title="Colores y tipografía del tema" description="Colores de fondo, textos y estados, tipos de letra y espaciado. Parten del color principal de «Identidad».">
                <SiteDesignTokensEditor
                  design={values.design}
                  level={customizationLevel}
                  hasBrandPalette={Boolean(primary)}
                  canEdit={canEdit}
                  error={errors['design.tokens.colors'] ?? errors['design.tokens'] ?? errors['design.customizationLevel']}
                  onChange={(next): void => setField('design', next)}
                />
              </Section>

              {(customizationLevel !== 'basic' || Boolean(errors['design.style'] || errors['design.sectionRadius'] || errors['design.variants'])) && (
                <Section id="site-design" icon={LayoutTemplate} title="Estilo general, fondo y redondeo" description="El estilo de todo el sitio, el fondo de la página (cuadrícula, limpio o genérico) y qué tan redondeadas son las tarjetas.">
                  <SiteStyleAndBackgroundEditor design={values.design} canEdit={canEdit} error={errors['design.style'] ?? errors['design.sectionRadius'] ?? errors['design.variants']} onChange={(next): void => setField('design', next)} />
                </Section>
              )}

              <Section id="site-header" icon={Menu} title="Menú superior y botones" description="Cambia el orden de los enlaces del menú superior, oculta los que no quieras y elige el color de los botones del sitio.">
                <SiteHeaderEditor
                  header={values.design.header}
                  primaryColor={values.primaryColor}
                  canEdit={canEdit}
                  error={errors['design.header']}
                  // undefined is not sent, so saving goes back to the original header
                  onChange={(header): void => setField('design', { ...values.design, header })}
                />
              </Section>

              <Section id="site-gradient-marks" icon={Sparkles} title="Dorados y degradados" description="El color, la forma y la dirección de los textos marcados con $$ en todo el sitio, tu propio degradado y el contraste de cada opción.">
                <SiteGradientMarksEditor
                  marks={values.design.gradientMarks}
                  canEdit={canEdit}
                  error={errors['design.gradientMarks']}
                  // undefined is not sent, so saving goes back to the original gold letters
                  onChange={(gradientMarks): void => setField('design', { ...values.design, gradientMarks })}
                />
              </Section>
            </Panel>
          </>
        )}

        {/* Floating bar: the live preview for anyone who can open the page (unless pinned beside), saving only for editors */}
        <div className="sticky bottom-4 flex flex-wrap items-center justify-end gap-3">
          {canEdit && dirtySections.size > 0 && (
            <div className="mr-auto flex items-center gap-2 rounded-full border border-border bg-background py-1 pr-1 pl-3 text-xs font-medium text-foreground shadow-sm">
              <span className="size-2 rounded-full bg-amber-500" aria-hidden="true" />
              {dirtySections.size === 1 ? 'Cambios sin guardar en 1 sección' : `Cambios sin guardar en ${dirtySections.size} secciones`}
              <AlertDialog>
                <AlertDialogTrigger render={<button type="button" disabled={isPending} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-muted-foreground hover:bg-secondary hover:text-foreground" />}>
                  <MorphIcon icon={RotateCcw} size={12} />
                  Descartar
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>¿Descartar los cambios sin guardar?</AlertDialogTitle>
                    <AlertDialogDescription>El formulario vuelve a lo último que se guardó. Las imágenes y videos de portada ya subidos no cambian.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Seguir editando</AlertDialogCancel>
                    <AlertDialogAction variant="destructive" onClick={onDiscard}>
                      Descartar cambios
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
          {!docked && <SiteLivePreview values={values} slug={slug} focus={SECTION_FOCUS[active]} docked={false} onDockChange={isWide ? setDocked : undefined} />}
          {canEdit && canDesign && <SiteTemplatesSheet values={values} type={type} onApply={applyTemplate} />}
          {canEdit && (
            <>
              {otherErrorSection && (
                <button type="button" onClick={(): void => select(otherErrorSection)} className="pill border border-destructive/30 bg-background px-3 py-1.5 text-destructive shadow-sm hover:bg-destructive/10">
                  Ver errores en {siteSectionLabel(otherErrorSection)}
                </button>
              )}
              <button type="submit" className="btn-brand shadow-lg" disabled={isPending}>
                {isPending ? 'Guardando…' : 'Guardar sitio web'}
              </button>
            </>
          )}
        </div>
      </div>

      {docked && <SiteLivePreview values={values} slug={slug} focus={SECTION_FOCUS[active]} docked onDockChange={setDocked} />}
    </form>
  );
};

const HTTPS_URL = /^https:\/\/[^\s<>"]+$/;

// Configuración › Sitio web: name, logo, cover, colors, contact and cover texts of the institution's own site. Saving
// refreshes the cached site and the page around it, so the panel takes the new brand at once
export const SitePage = ({ publicInstitution }: { publicInstitution?: string }): JSX.Element => {
  const page = useGetSite();
  const slug = useInstitutionSlug();
  // The suggested texts depend on the kind; the form starts again once the session tells it
  const { institutionType } = useWorkspace();
  const data = page.data;
  const mismatch = Boolean(publicInstitution && slug && slug !== publicInstitution);
  // Bumped by «Descartar»: the form remounts from the saved site
  const [discards, setDiscards] = useState(0);
  // The open page is the route below /site (identity, contact…); /site itself is the summary. This runs in the
  // layout, which stays mounted across those routes, so switching pages keeps unsaved changes
  const segment = useSelectedLayoutSegment();
  const active: SiteSettingsView = segment && SITE_SETTINGS_SECTIONS.some((s) => s.key === segment) ? (segment as SiteSettingsSection) : 'summary';
  return (
    <AcademicPage wide context={null} titleId="site-title" title="Sitio web y marca" description="El nombre, logo, colores y datos de contacto que ven estudiantes, familias y visitantes. Mientras no guardes nada, el sitio usa la marca de la plataforma.">
      {page.error ? (
        <LoadError message={page.error} onRetry={page.reload} />
      ) : page.isLoading || !data ? (
        <PageSkeleton />
      ) : (
        <div className="space-y-6">
          {mismatch && (
            <p className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs leading-5 text-amber-900 dark:text-amber-200">
              Estás editando el sitio de <strong>{slug}</strong>, pero la portada pública local (<code>/</code>) está apuntando actualmente a <strong>{publicInstitution}</strong> (<code>APP__SITE__INSTITUTION</code>). Cambia de institución arriba o actualiza esa variable para ver estos cambios en <code>/</code>.
            </p>
          )}
          {!data.canEdit && (
            <p className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-3 text-sm text-muted-foreground">
              <MorphIcon icon={Eye} size={16} />
              Solo lectura: dirección edita el sitio web y la marca.
            </p>
          )}
          {data.site.updatedByName && <p className="text-xs text-muted-foreground">Última edición: {data.site.updatedByName}</p>}
          <SiteForm
            key={`${data.site.updatedAt}-${institutionType}-${discards}`}
            site={data.site}
            type={institutionType}
            canDesign={data.canDesign}
            canEdit={data.canEdit}
            // A full reload: the brand colors live in the root layout's <head>, which a soft refresh does not replace
            onSaved={(): void => window.location.reload()}
            active={active}
            onDiscard={(): void => setDiscards((n) => n + 1)}
          />
        </div>
      )}
    </AcademicPage>
  );
};
