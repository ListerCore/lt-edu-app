'use client';

import { useState, type JSX, type ReactNode } from 'react';
import { Blocks, ChevronDown, Compass, Eye, Grid2x2, Info, Menu, Image as ImageIcon, Layers, LayoutTemplate, Megaphone, Palette, PanelTop, Phone, Share2, Sparkles, Type, Video, WandSparkles } from 'lucide';
import type { IconInput } from 'morphicons/react';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { MorphIcon } from '@/components/ui/morph-icon';
import { Textarea } from '@/components/ui/textarea';
import { AcademicPage, LoadError, PageSkeleton, controlClassName } from '@/features/protected/academic/components/academic-ui';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import { useWorkspace } from '@/features/protected/dashboard/hooks/use-workspace';
import type { InstitutionType } from '@/features/protected/dashboard/types';
import { cloudinarySized, isHexColor } from '@/lib/brand';
import { BENEFIT_ICONS, buildDemoSiteShowcasePreset, parseSectionRadiusPx, SITE_BACKGROUND_STYLES, SITE_HERO_LIMITS, SITE_SECTION_KEYS, SITE_STYLES } from '@/lib/site-sections';
import { countHiddenActiveTokens, resolveCustomizationLevel } from '@/lib/site-design-tokens';
import type { SiteBackgroundStyle } from '@/lib/types';
import { cn } from '@/lib/utils';
import { SOCIAL_NETWORKS } from '@/lib/social-networks';
import { useGetSite } from '../hooks/use-get-site';
import { useSaveSite } from '../hooks/use-save-site';
import { SiteAnnouncementBarEditor } from './site-announcement-bar-editor';
import { SiteCustomizationLevelSelector } from './site-customization-level';
import { SiteHeroTypeEditor, SiteSectionsLayoutBar, SiteStyleAndBackgroundEditor } from './site-design-editor';
import { SiteDesignTokensEditor } from './site-design-tokens-editor';
import { ComingSoonBadge, SiteFutureHeroLibrary, SiteFutureLandingTypes } from './site-future-architecture';
import { SiteFutureLayoutLibrary, SiteFuturePlatformCapabilities, SiteFutureSectionLibrary } from './site-future-libraries';
import { SiteHeroField } from './site-hero-field';
import { SiteHeroShowcaseEditor } from './site-hero-showcase-editor';
import { SiteImageUploadButton } from './site-image-upload-button';
import { SiteLivePreview } from './site-live-preview';
import { SiteVideoField } from './site-video-field';
import { previewSiteOf } from '../lib/section-preview-site';
import { SiteSectionsEditor } from './site-sections-editor';
import { SitePopupsTab } from './site-popups-tab';
import { SiteAboutEditor } from './site-about-editor';
import { SiteHeaderEditor } from './site-header-editor';
import type { Site, SiteValues } from '../types';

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

type SiteTab = 'content' | 'design' | 'about' | 'popups';

const SITE_TAB_LABELS: Record<SiteTab, string> = { content: 'Contenido', design: 'Diseño del sitio', about: 'Nosotros', popups: 'Anuncios' };

const isCoverErrorKey = (key: string): boolean => key === 'heroBadge' || key === 'heroTitle' || key === 'heroSubtitle' || key === 'highlights' || key.startsWith('hero.');

const isDesignOnlyErrorKey = (key: string): boolean => key === 'logoUrl' || key === 'primaryColor' || key === 'accentColor' || key === 'design' || key.startsWith('design.') || key.startsWith('sections.') || isCoverErrorKey(key);

// The home pop-up's look lives in design but is edited in its own tab (Anuncios)
const isPopupErrorKey = (key: string): boolean => key === 'design.popup' || key.startsWith('design.popup.');

// The "Nosotros" page lives in design too, but has its own tab
const isAboutErrorKey = (key: string): boolean => key === 'design.about' || key.startsWith('design.about.');

// Tab where the field behind a validation error is edited
const tabOfErrorKey = (key: string): SiteTab => (isPopupErrorKey(key) ? 'popups' : isAboutErrorKey(key) ? 'about' : isDesignOnlyErrorKey(key) ? 'design' : 'content');

const isVisibleInTab = (key: string, tab: SiteTab): boolean => tabOfErrorKey(key) === tab;

const Section = ({ id, icon, title, description, badge, children }: { id: string; icon: IconInput; title: string; description: string; badge?: JSX.Element; children: ReactNode }): JSX.Element => (
  <section aria-labelledby={id} className="rounded-2xl border border-border bg-background p-5 md:p-6">
    <header className="flex items-start gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand" aria-hidden="true">
        <MorphIcon icon={icon} size={16} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id={id} className="text-base font-semibold text-foreground">
            {title}
          </h2>
          {badge}
        </div>
        <p className="mt-0.5 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
    </header>
    <div className="mt-6">{children}</div>
  </section>
);

const CollapsibleSection = ({
  id,
  icon,
  title,
  description,
  summaryTag,
  badge,
  hasError = false,
  isOpen,
  onToggle,
  children,
}: {
  id: string;
  icon: IconInput;
  title: string;
  description: string;
  summaryTag?: string;
  badge?: JSX.Element;
  hasError?: boolean;
  isOpen: boolean;
  onToggle: () => void;
  children: ReactNode;
}): JSX.Element => {
  const expanded = isOpen || hasError;
  return (
    <section aria-labelledby={id} className={cn('rounded-2xl border bg-background transition-colors', hasError ? 'border-destructive/50' : 'border-border')}>
      <button
        type="button"
        id={id}
        aria-expanded={expanded}
        aria-controls={`${id}-body`}
        onClick={onToggle}
        className="flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left transition-colors hover:bg-surface/60 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none md:px-5"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand" aria-hidden="true">
          <MorphIcon icon={icon} size={16} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-foreground md:text-base">{title}</span>
            {summaryTag && <span className="pill bg-secondary text-muted-foreground">{summaryTag}</span>}
            {badge}
            {hasError && <span className="size-2 rounded-full bg-destructive" aria-label="con errores" />}
          </span>
          <span className="mt-0.5 line-clamp-1 block text-xs text-muted-foreground">{description}</span>
        </span>
        <MorphIcon icon={ChevronDown} size={17} className={cn('shrink-0 text-muted-foreground transition-transform duration-200', expanded && 'rotate-180')} />
      </button>
      {expanded && (
        <div id={`${id}-body`} className="border-t border-border p-4 md:p-6">
          {children}
        </div>
      )}
    </section>
  );
};

const DESIGN_SECTION_IDS = ['site-brand', 'site-design', 'site-header', 'site-hero-design', 'site-sections-design', 'site-announcement-bar', 'site-landing-types', 'site-hero-library', 'site-layout-library', 'site-section-library', 'site-builder-platform'] as const;

const IS_DEV_DEMO_ENABLED = process.env.NODE_ENV !== 'production';

// canDesign (the platform superadmin) adds the logo, the colors and the design of the site; dirección never sees them
const SiteForm = ({ site, type, canEdit, canDesign, onSaved }: { site: Site; type: InstitutionType; canEdit: boolean; canDesign: boolean; onSaved: () => void }): JSX.Element => {
  const { values, errors, isPending, setField, submit } = useSaveSite({ site, type, canDesign, onSaved });
  const slug = useInstitutionSlug();
  const [activeTab, setActiveTab] = useState<SiteTab>('content');
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const [demoLoadedNotice, setDemoLoadedNotice] = useState(false);

  const toggleSection = (id: string): void => setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  const allDesignOpen = DESIGN_SECTION_IDS.every((id) => openSections[id]);
  const setAllDesignOpen = (open: boolean): void =>
    setOpenSections(Object.fromEntries(DESIGN_SECTION_IDS.map((id) => [id, open])));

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
  const primary = isHexColor(values.primaryColor) ? values.primaryColor : '';
  const accent = isHexColor(values.accentColor) ? values.accentColor : primary;
  const logo = HTTPS_URL.test(values.logoUrl) ? values.logoUrl : '';
  const errorKeys = Object.keys(errors).filter((k) => Boolean(errors[k]));
  // The vivid style draws its own cover from the cover texts and highlights, so the split cover's editor stays out
  const isSplitHero = values.design.variants.hero === 'split_showcase' && values.design.style !== 'vivid';
  const customizationLevel = resolveCustomizationLevel(values.design.customizationLevel);
  const hiddenTokenCount = countHiddenActiveTokens(values.design.tokens, customizationLevel);
  const hasTokenErrors = Boolean(errors['design.tokens'] || errorKeys.some((k) => k.startsWith('design.tokens.')) || errors['design.customizationLevel']);
  const hasContentErrors = errorKeys.some((k) => isVisibleInTab(k, 'content'));
  const hasDesignErrors = errorKeys.some((k) => isVisibleInTab(k, 'design'));
  const hasPopupErrors = errorKeys.some((k) => isVisibleInTab(k, 'popups'));
  const hasAboutErrors = errorKeys.some((k) => isVisibleInTab(k, 'about'));
  // First other tab holding an error, to point the superadmin there
  const inactiveErrorTab: SiteTab | null = canDesign ? (errorKeys.map(tabOfErrorKey).find((t) => t !== activeTab) ?? null) : null;

  return (
    <form
      className="space-y-8"
      onSubmit={(e): void => {
        e.preventDefault();
        submit();
      }}
    >
      {canDesign && (
        <div className="space-y-4">
          <div role="tablist" aria-label="Configuración del sitio web" className="flex gap-1 overflow-x-auto border-b border-border">
            <button
              type="button"
              role="tab"
              id="site-tab-content"
              aria-selected={activeTab === 'content'}
              aria-controls="site-panel-content"
              onClick={(): void => setActiveTab('content')}
              className={cn('-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors', activeTab === 'content' ? 'border-brand text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}
            >
              Contenido
              {hasContentErrors && <span className="size-1.5 rounded-full bg-destructive" aria-label="con errores" />}
            </button>
            <button
              type="button"
              role="tab"
              id="site-tab-design"
              aria-selected={activeTab === 'design'}
              aria-controls="site-panel-design"
              onClick={(): void => setActiveTab('design')}
              className={cn('-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors', activeTab === 'design' ? 'border-brand text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}
            >
              Diseño del sitio
              <span className="pill bg-brand-soft text-brand">Plataforma</span>
              {hasDesignErrors && <span className="size-1.5 rounded-full bg-destructive" aria-label="con errores" />}
            </button>
            <button
              type="button"
              role="tab"
              id="site-tab-about"
              aria-selected={activeTab === 'about'}
              aria-controls="site-panel-about"
              onClick={(): void => setActiveTab('about')}
              className={cn('-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors', activeTab === 'about' ? 'border-brand text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}
            >
              <MorphIcon icon={Info} size={14} />
              Nosotros
              {values.design.about?.enabled && <span className="pill bg-success/12 text-success">Publicada</span>}
              {hasAboutErrors && <span className="size-1.5 rounded-full bg-destructive" aria-label="con errores" />}
            </button>
            <button
              type="button"
              role="tab"
              id="site-tab-popups"
              aria-selected={activeTab === 'popups'}
              aria-controls="site-panel-popups"
              onClick={(): void => setActiveTab('popups')}
              className={cn('-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors', activeTab === 'popups' ? 'border-brand text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}
            >
              <MorphIcon icon={Megaphone} size={14} />
              Anuncios
              {hasPopupErrors && <span className="size-1.5 rounded-full bg-destructive" aria-label="con errores" />}
            </button>
          </div>

          {inactiveErrorTab && (
            <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              <span>Hay errores de validación en la pestaña {SITE_TAB_LABELS[inactiveErrorTab]}.</span>
              <button type="button" onClick={(): void => setActiveTab(inactiveErrorTab)} className="font-semibold underline underline-offset-4 hover:opacity-80">
                Ir a {SITE_TAB_LABELS[inactiveErrorTab]}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Keep both panels mounted when canDesign is true so switching tabs preserves inner UI state */}
      <div
        id={canDesign ? 'site-panel-content' : undefined}
        role={canDesign ? 'tabpanel' : undefined}
        aria-labelledby={canDesign ? 'site-tab-content' : undefined}
        hidden={canDesign && activeTab !== 'content'}
        className={cn('space-y-8', canDesign && activeTab !== 'content' && 'hidden')}
      >
        <Section id="site-identity" icon={Type} title="Nombre" description="Cómo se presenta la institución en el sitio público y en el panel.">
          <fieldset className="grid gap-4 sm:grid-cols-2" disabled={!canEdit}>
            {identity.map(field)}
          </fieldset>
        </Section>

        <Section id="site-images" icon={ImageIcon} title="Imagen de portada" description="La foto grande del inicio. Se sube aquí mismo y se guarda en el servidor de la plataforma.">
          <SiteHeroField heroImage={site.heroImage} canEdit={canEdit} siteSaved={Boolean(site.updatedAt)} onDone={onSaved} />
        </Section>

        {values.design.style === 'vivid' && (
          <Section id="site-video" icon={Video} title="Video de portada" description="Opcional. Se reproduce sin sonido sobre la foto en computadoras; en celulares se ve la foto.">
            <SiteVideoField heroVideo={site.heroVideo} canEdit={canEdit} siteSaved={Boolean(site.updatedAt)} onDone={onSaved} />
          </Section>
        )}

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

        {!canDesign && (
          <Section id="site-cover" icon={Sparkles} title="Portada" description="Textos sobre la imagen de portada. Si los dejas vacíos se usan el nombre, el lema y la descripción.">
            {coverBasicFields}
            {isSplitHero && (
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
            )}
          </Section>
        )}

        {!canDesign && (
          <Section id="site-sections" icon={Layers} title="Secciones de la portada" description="Los bloques que siguen a la portada en la página de inicio. Empiezan con textos sugeridos para este tipo de institución: ajústalos, apágalos o vuelve a los valores por defecto.">
            <SiteSectionsEditor
              sections={values.sections}
              style={values.design.style}
              type={type}
              canEdit={canEdit}
              errors={errors}
              structureVariant={values.design.variants.structure}
              onChange={(next): void => setField('sections', next)}
            />
          </Section>
        )}
      </div>

      {canDesign && (
        <div id="site-panel-design" role="tabpanel" aria-labelledby="site-tab-design" hidden={activeTab !== 'design'} className={cn('space-y-4', activeTab !== 'design' && 'hidden')}>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-border bg-surface px-4 py-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-foreground">Diseño del sitio</h2>
                <span className="pill bg-brand-soft text-brand">Solo plataforma</span>
              </div>
              <p className="mt-1 max-w-2xl text-xs leading-5 text-muted-foreground">Cada bloque empieza comprimido como etiqueta: haz clic en cualquiera para editar marca, fondo, redondeo, portada, secciones o anuncios.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {canEdit && IS_DEV_DEMO_ENABLED && (
                <button type="button" onClick={loadDemoData} className="btn-alt h-8 px-3 text-xs">
                  <MorphIcon icon={WandSparkles} size={13} />
                  Cargar datos de prueba
                </button>
              )}
              <button type="button" onClick={(): void => setAllDesignOpen(!allDesignOpen)} className="btn-alt h-8 px-3 text-xs">
                {allDesignOpen ? 'Comprimir todo' : 'Expandir todo'}
              </button>
            </div>
          </div>

          {demoLoadedNotice && (
            <p className="rounded-xl border border-brand/30 bg-brand-soft px-4 py-2.5 text-xs font-medium text-foreground">
              Datos de prueba cargados en el formulario (incluye WhatsApp, ubicación de Google Maps, textos, íconos, videos y secciones). Haz clic en <strong>Guardar sitio web</strong> para aplicarlos en <code>/</code>.
            </p>
          )}

          <SiteCustomizationLevelSelector
            value={customizationLevel}
            hiddenCount={hiddenTokenCount}
            canEdit={canEdit}
            onChange={(next): void => setField('design', { ...values.design, customizationLevel: next })}
          />

          <CollapsibleSection
            id="site-brand"
            icon={Palette}
            title="Identidad de marca y Design System"
            description="Logo institucional, color principal, color de acento y tokens del tema."
            summaryTag={primary ? primary : 'Marca de plataforma'}
            hasError={Boolean(errors.logoUrl || errors.primaryColor || errors.accentColor || hasTokenErrors)}
            isOpen={Boolean(openSections['site-brand'])}
            onToggle={(): void => toggleSection('site-brand')}
          >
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
              {primary ? (
                <div className="mt-5 flex flex-wrap items-center gap-4 rounded-xl border border-border bg-surface p-4" aria-label="Vista previa de los colores">
                  <span className="inline-flex h-10 items-center rounded-full px-5 text-sm font-semibold text-white" style={{ background: primary }}>
                    Ingresar a la plataforma
                  </span>
                  <span className="text-2xl font-semibold" style={{ backgroundImage: `linear-gradient(124deg, ${primary} 30%, ${accent})`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>
                    {values.displayName || 'Nombre de la institución'}
                  </span>
                </div>
              ) : (
                <></>
              )}
            </div>

            <div className="mt-6">
              <SiteDesignTokensEditor
                design={values.design}
                level={customizationLevel}
                hasBrandPalette={Boolean(primary)}
                canEdit={canEdit}
                error={errors['design.tokens.colors'] ?? errors['design.tokens'] ?? errors['design.customizationLevel']}
                onChange={(next): void => setField('design', next)}
              />
            </div>
          </CollapsibleSection>

          {(customizationLevel !== 'basic' || Boolean(errors['design.style'] || errors['design.sectionRadius'] || errors['design.variants'])) && (
            <CollapsibleSection
              id="site-design"
              icon={LayoutTemplate}
              title="Estilo general, fondo y redondeo"
              description="Geometría general, fondo de página (cuadrícula, limpio o genérico) y redondeo con vista previa en vivo."
              summaryTag={`${SITE_STYLES.find((s) => s.key === values.design.style)?.label ?? 'Moderno'} · ${SITE_BACKGROUND_STYLES.find((b) => b.key === (values.design.variants.background ?? 'grid'))?.label ?? 'Cuadrícula'} · ${parseSectionRadiusPx(values.design.sectionRadius, values.design.style)} px`}
              hasError={Boolean(errors['design.style'] || errors['design.sectionRadius'] || errors['design.variants'])}
              isOpen={Boolean(openSections['site-design'])}
              onToggle={(): void => toggleSection('site-design')}
            >
              <SiteStyleAndBackgroundEditor design={values.design} canEdit={canEdit} error={errors['design.style'] ?? errors['design.sectionRadius'] ?? errors['design.variants']} onChange={(next): void => setField('design', next)} />
            </CollapsibleSection>
          )}

          <CollapsibleSection
            id="site-header"
            icon={Menu}
            title="Encabezado: orden del menú y color de botones"
            description="Cambia el orden de los enlaces del encabezado, oculta los que no quieras y elige el color de los botones del sitio."
            summaryTag={values.design.header ? 'Personalizado' : 'Original'}
            hasError={Boolean(errors['design.header'])}
            isOpen={Boolean(openSections['site-header'])}
            onToggle={(): void => toggleSection('site-header')}
          >
            <SiteHeaderEditor
              header={values.design.header}
              primaryColor={values.primaryColor}
              canEdit={canEdit}
              error={errors['design.header']}
              // undefined is not sent, so saving goes back to the original header
              onChange={(header): void => setField('design', { ...values.design, header })}
            />
          </CollapsibleSection>

          <CollapsibleSection
            id="site-hero-design"
            icon={Sparkles}
            title="Portada principal (Hero) y destacados"
            description="Fondo completo o Dividido con multimedia: textos, tipografía, íconos, botones WhatsApp y reproductor."
            summaryTag={values.design.style === 'vivid' ? 'Portada del estilo Vistoso' : isSplitHero ? 'Dividido con multimedia' : 'Fondo completo'}
            hasError={Boolean(errors.heroBadge || errors.heroTitle || errors.heroSubtitle || errors.highlights || errors.whatsappNumber || errorKeys.some((k) => k.startsWith('hero.')))}
            isOpen={Boolean(openSections['site-hero-design'])}
            onToggle={(): void => toggleSection('site-hero-design')}
          >
            <SiteHeroTypeEditor
              design={values.design}
              canEdit={canEdit}
              coverHeroSlot={
                <div className="mt-5 rounded-2xl border border-border bg-surface/50 p-4 sm:p-5">
                  <div className="mb-4">
                    <h3 className="text-sm font-semibold text-foreground">Textos de portada y destacados</h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">Textos sobre la imagen de portada y tarjetas destacadas. Si los dejas vacíos se usan el nombre, el lema y la descripción de «Contenido».</p>
                  </div>
                  {coverBasicFields}
                </div>
              }
              splitShowcaseSlot={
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
                  collapsible={false}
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
              }
              onChange={(next): void => setField('design', next)}
            />
          </CollapsibleSection>

          <CollapsibleSection
            id="site-sections-design"
            icon={Layers}
            title="Secciones de la portada (orden, diseño y contenido)"
            description="Orden, variante visual, íconos, beneficios, formas de atención, niveles, matrícula, preguntas y cierre."
            summaryTag={`${SITE_SECTION_KEYS.filter((k) => values.sections[k].enabled).length} de ${SITE_SECTION_KEYS.length} activas`}
            hasError={Boolean(errors['design.variants'] || errorKeys.some((k) => k.startsWith('sections.') || k.startsWith('design.sectionStyles')))}
            isOpen={Boolean(openSections['site-sections-design'])}
            onToggle={(): void => toggleSection('site-sections-design')}
          >
            <div className="space-y-6">
              {customizationLevel !== 'basic' && (
                <SiteSectionsLayoutBar design={values.design} type={type} canEdit={canEdit} error={errors['design.variants']} onChange={(next): void => setField('design', next)} />
              )}
              <SiteSectionsEditor
                sections={values.sections}
                style={values.design.style}
                type={type}
                canEdit={canEdit}
                errors={errors}
                structureVariant={values.design.variants.structure}
                onStructureVariantChange={
                  canDesign
                    ? (v): void => setField('design', { ...values.design, variants: { ...values.design.variants, structure: v } })
                    : undefined
                }
                onChange={(next): void => setField('sections', next)}
                visual={
                  customizationLevel === 'advanced'
                    ? { design: values.design, previewSite: (k) => previewSiteOf(values, type, k, slug), onDesignChange: (next): void => setField('design', next) }
                    : undefined
                }
              />
            </div>
          </CollapsibleSection>

          <CollapsibleSection
            id="site-announcement-bar"
            icon={Megaphone}
            title="Barra de anuncios (Announcement Bar)"
            description="Avisos superiores o flotantes con datos enlazados del tenant, programación horaria y contraste WCAG AA."
            summaryTag={values.design.announcementBar.enabled ? `${values.design.announcementBar.items.length} configuradas` : 'Inactiva'}
            hasError={Boolean(errors['design.announcementBar'])}
            isOpen={Boolean(openSections['site-announcement-bar'])}
            onToggle={(): void => toggleSection('site-announcement-bar')}
          >
            <SiteAnnouncementBarEditor
              bar={values.design.announcementBar}
              siteValues={values}
              type={type}
              canEdit={canEdit}
              error={errors['design.announcementBar']}
              onChange={(announcementBar): void => setField('design', { ...values.design, announcementBar })}
            />
          </CollapsibleSection>

          <CollapsibleSection
            id="site-landing-types"
            icon={Compass}
            title="Taxonomía de tipos de landing"
            badge={<ComingSoonBadge />}
            description="Tipos de página pública según objetivo funcional o comercial previstos en el estándar modular."
            isOpen={Boolean(openSections['site-landing-types'])}
            onToggle={(): void => toggleSection('site-landing-types')}
          >
            <SiteFutureLandingTypes />
          </CollapsibleSection>

          <CollapsibleSection
            id="site-hero-library"
            icon={PanelTop}
            title="Biblioteca de Hero Sections"
            badge={<ComingSoonBadge />}
            description="Composiciones de portada principal y propiedades editables por variante."
            isOpen={Boolean(openSections['site-hero-library'])}
            onToggle={(): void => toggleSection('site-hero-library')}
          >
            <SiteFutureHeroLibrary />
          </CollapsibleSection>

          <CollapsibleSection
            id="site-layout-library"
            icon={Grid2x2}
            title="Biblioteca de layouts para secciones"
            badge={<ComingSoonBadge />}
            description="Distribuciones reutilizables y propiedades de grilla, espaciado y alineación."
            isOpen={Boolean(openSections['site-layout-library'])}
            onToggle={(): void => toggleSection('site-layout-library')}
          >
            <SiteFutureLayoutLibrary />
          </CollapsibleSection>

          <CollapsibleSection
            id="site-section-library"
            icon={Blocks}
            title="Biblioteca completa de secciones editables"
            badge={<ComingSoonBadge />}
            description="Catálogo modular completo por categoría funcional."
            isOpen={Boolean(openSections['site-section-library'])}
            onToggle={(): void => toggleSection('site-section-library')}
          >
            <SiteFutureSectionLibrary />
          </CollapsibleSection>

          <CollapsibleSection
            id="site-builder-platform"
            icon={WandSparkles}
            title="Responsive, recursos, editor visual y evolución"
            badge={<ComingSoonBadge />}
            description="Capacidades transversales del futuro sistema modular: responsive, Asset Library y editor Drag & Drop."
            isOpen={Boolean(openSections['site-builder-platform'])}
            onToggle={(): void => toggleSection('site-builder-platform')}
          >
            <SiteFuturePlatformCapabilities />
          </CollapsibleSection>
        </div>
      )}

      {canDesign && (
        <div id="site-panel-about" role="tabpanel" aria-labelledby="site-tab-about" hidden={activeTab !== 'about'} className={cn(activeTab !== 'about' && 'hidden')}>
          <SiteAboutEditor
            about={values.design.about}
            displayName={values.displayName}
            canEdit={canEdit}
            error={errors['design.about']}
            onChange={(about): void => setField('design', { ...values.design, about })}
          />
        </div>
      )}

      {canDesign && (
        <div id="site-panel-popups" role="tabpanel" aria-labelledby="site-tab-popups" hidden={activeTab !== 'popups'} className={cn(activeTab !== 'popups' && 'hidden')}>
          <SitePopupsTab
            popup={values.design.popup}
            canEdit={canEdit}
            error={errors['design.popup']}
            primaryColor={values.primaryColor}
            displayName={values.displayName}
            // undefined is not sent, so saving goes back to the original look
            onChange={(popup): void => setField('design', { ...values.design, popup })}
          />
        </div>
      )}

      {/* Floating bar: the live preview for anyone who can open the page, saving only for editors */}
      <div className="sticky bottom-4 flex flex-wrap items-center justify-end gap-3">
        <SiteLivePreview values={values} slug={slug} />
        {canEdit && (
          <>
            {inactiveErrorTab && (
              <button type="button" onClick={(): void => setActiveTab(inactiveErrorTab)} className="pill border border-destructive/30 bg-background px-3 py-1.5 text-destructive shadow-sm hover:bg-destructive/10">
                Ver errores en {SITE_TAB_LABELS[inactiveErrorTab]}
              </button>
            )}
            <button type="submit" className="btn-brand shadow-lg" disabled={isPending}>
              {isPending ? 'Guardando…' : 'Guardar sitio web'}
            </button>
          </>
        )}
      </div>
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
  return (
    <AcademicPage context={null} titleId="site-title" title="Sitio web y marca" description="El nombre, logo, colores y datos de contacto que ven estudiantes, familias y visitantes. Mientras no guardes nada, el sitio usa la marca de la plataforma.">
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
            key={`${data.site.updatedAt}-${institutionType}`}
            site={data.site}
            type={institutionType}
            canDesign={data.canDesign}
            canEdit={data.canEdit}
            // A full reload: the brand colors live in the root layout's <head>, which a soft refresh does not replace
            onSaved={(): void => window.location.reload()}
          />
        </div>
      )}
    </AcademicPage>
  );
};
