'use client';

import type { JSX } from 'react';
import { Eye, Image as ImageIcon, Layers, LayoutTemplate, Palette, Phone, Share2, Sparkles, Type, Video } from 'lucide';
import type { IconInput } from 'morphicons/react';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { MorphIcon } from '@/components/ui/morph-icon';
import { AcademicPage, LoadError, PageSkeleton, controlClassName } from '@/features/protected/academic/components/academic-ui';
import { useWorkspace } from '@/features/protected/dashboard/hooks/use-workspace';
import type { InstitutionType } from '@/features/protected/dashboard/types';
import { cloudinarySized, isHexColor } from '@/lib/brand';
import { SOCIAL_NETWORKS } from '@/lib/social-networks';
import { useGetSite } from '../hooks/use-get-site';
import { useSaveSite } from '../hooks/use-save-site';
import { SiteDesignEditor } from './site-design-editor';
import { SiteHeroField } from './site-hero-field';
import { SiteVideoField } from './site-video-field';
import { SiteSectionsEditor } from './site-sections-editor';
import type { Site, SiteValues } from '../types';

type TextKey = Exclude<keyof SiteValues, 'highlights' | 'sections' | 'design'>;
interface TextField {
  key: TextKey;
  label: string;
  placeholder: string;
  max: number;
  hint?: string;
  wide?: boolean;
  inputMode?: 'url' | 'email' | 'tel' | 'numeric';
}

const identity: TextField[] = [
  { key: 'displayName', label: 'Nombre que se muestra', placeholder: 'Ej.: CEBA Joseph Lister', max: 120, hint: 'En la barra superior, el panel, la pestaña del navegador y los carnés.' },
  { key: 'tagline', label: 'Lema corto', placeholder: 'Ej.: CEBA Privado Virtual', max: 120 },
  { key: 'description', label: 'Descripción', placeholder: 'Una o dos líneas sobre la institución, para buscadores y la portada', max: 300, wide: true },
];
const images: TextField[] = [
  { key: 'logoUrl', label: 'URL del logo', placeholder: 'https://res.cloudinary.com/…/escudo.png', max: 500, inputMode: 'url', hint: 'PNG cuadrado con fondo transparente (512 × 512). También se usa como ícono de la pestaña.', wide: true },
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
  { key: 'mapsUrl', label: 'Enlace de Google Maps', placeholder: 'https://maps.app.goo.gl/…', max: 500, inputMode: 'url' },
];
const social: TextField[] = SOCIAL_NETWORKS.map(({ key, label, placeholder }) => ({ key, label, placeholder, max: 300, inputMode: 'url' }));
const cover: TextField[] = [
  { key: 'heroBadge', label: 'Etiqueta', placeholder: 'Ej.: CEBA Privado Virtual · Ayacucho', max: 80 },
  { key: 'heroTitle', label: 'Título', placeholder: 'Ej.: Termina tu secundaria, a tu ritmo y desde casa.', max: 120 },
  { key: 'heroSubtitle', label: 'Subtítulo', placeholder: 'Ej.: Educación Básica Alternativa, ciclo Avanzado, 1.° a 4.° grado.', max: 300, wide: true },
];

const Section = ({ id, icon, title, description, children }: { id: string; icon: IconInput; title: string; description: string; children: JSX.Element | JSX.Element[] }): JSX.Element => (
  <section aria-labelledby={id} className="rounded-2xl border border-border bg-background p-5 md:p-6">
    <header className="flex items-start gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand" aria-hidden="true">
        <MorphIcon icon={icon} size={16} />
      </span>
      <div>
        <h2 id={id} className="text-base font-semibold text-foreground">
          {title}
        </h2>
        <p className="mt-0.5 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
    </header>
    <div className="mt-6">{children}</div>
  </section>
);

// canDesign (the platform superadmin) adds the logo, the colors and the design of the site; dirección never sees them
const SiteForm = ({ site, type, canEdit, canDesign, onSaved }: { site: Site; type: InstitutionType; canEdit: boolean; canDesign: boolean; onSaved: () => void }): JSX.Element => {
  const { values, errors, isPending, setField, submit } = useSaveSite({ site, type, canDesign, onSaved });
  const field = ({ key, label, placeholder, max, hint, wide, inputMode }: TextField): JSX.Element => (
    <div key={key} className={wide ? 'sm:col-span-2' : undefined}>
      <FormField id={`site-${key}`} label={label} hint={hint} error={errors[key]}>
        <Input id={`site-${key}`} value={values[key]} placeholder={placeholder} maxLength={max} disabled={!canEdit} inputMode={inputMode} onChange={(e): void => setField(key, e.target.value)} aria-invalid={Boolean(errors[key])} className={controlClassName} />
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
  const primary = isHexColor(values.primaryColor) ? values.primaryColor : '';
  const accent = isHexColor(values.accentColor) ? values.accentColor : primary;
  const logo = HTTPS_URL.test(values.logoUrl) ? values.logoUrl : '';

  return (
    <form
      className="space-y-8"
      onSubmit={(e): void => {
        e.preventDefault();
        submit();
      }}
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

      <Section id="site-contact" icon={Phone} title="Contacto" description="Aparece en la página de contacto, el pie de página, el botón de WhatsApp y los carnés.">
        <fieldset className="grid gap-4 sm:grid-cols-2" disabled={!canEdit}>
          {contact.map(field)}
        </fieldset>
      </Section>

      <Section id="site-social" icon={Share2} title="Redes sociales" description="Botones flotantes junto al de WhatsApp y en el pie de página. Pega el enlace de cada perfil; la red que dejes vacía no se muestra.">
        <fieldset className="grid gap-4 sm:grid-cols-2" disabled={!canEdit}>
          {social.map(field)}
        </fieldset>
      </Section>

      <Section id="site-cover" icon={Sparkles} title="Portada" description="Textos sobre la imagen de portada. Si los dejas vacíos se usan el nombre, el lema y la descripción.">
        <fieldset className="grid gap-4 sm:grid-cols-2" disabled={!canEdit}>
          {cover.map(field)}
        </fieldset>
        <fieldset className="mt-6 grid gap-4 sm:grid-cols-3" disabled={!canEdit}>
          <legend className="mb-2 text-sm font-semibold text-foreground">Destacados (hasta tres)</legend>
          {values.highlights.map(
            (h, i): JSX.Element => (
              <div key={i} className="space-y-2 rounded-xl border border-border p-3">
                <Input aria-label={`Destacado ${i + 1}: título`} value={h.title} placeholder="Ej.: 100 % virtual" maxLength={40} disabled={!canEdit} onChange={(e): void => setField('highlights', values.highlights.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} className={controlClassName} />
                <Input aria-label={`Destacado ${i + 1}: texto`} value={h.text} placeholder="Ej.: clases en vivo desde el celular o la PC" maxLength={120} disabled={!canEdit} onChange={(e): void => setField('highlights', values.highlights.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} className={controlClassName} />
              </div>
            ),
          )}
          {errors.highlights && <p className="text-sm text-destructive sm:col-span-3">{errors.highlights}</p>}
        </fieldset>
      </Section>

      <Section id="site-sections" icon={Layers} title="Secciones de la portada" description="Los bloques que siguen a la portada en la página de inicio. Empiezan con textos sugeridos para este tipo de institución: ajústalos, apágalos o vuelve a los valores por defecto.">
        <SiteSectionsEditor sections={values.sections} style={values.design.style} type={type} canEdit={canEdit} errors={errors} onChange={(next): void => setField('sections', next)} />
      </Section>

      {canDesign && (
        <div className="space-y-8 border-t border-dashed border-border pt-8">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Diseño del sitio</h2>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">Solo la plataforma lo ve y lo cambia: logo, colores, estilo, orden y diseño de las secciones. Dirección edita el contenido de arriba.</p>
          </div>
      <Section id="site-logo" icon={ImageIcon} title="Logo" description="El logo se sube a Cloudinary (carpeta de la institución) y aquí se pega su URL de «Copy URL».">
        <fieldset className="grid gap-4 sm:grid-cols-[8rem_1fr]">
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
      </Section>

      <Section id="site-colors" icon={Palette} title="Colores" description="Toma los colores del logo. Del principal salen botones, enlaces y menú activo; el de acento acompaña degradados y resaltados. El tema oscuro se ajusta solo.">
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
      </Section>

          <Section id="site-design" icon={LayoutTemplate} title="Estilo y secciones" description="El estilo general del sitio, el orden de las secciones y el diseño de cada una. Los colores de la institución se aplican encima.">
            <SiteDesignEditor design={values.design} type={type} error={errors['design.style'] ?? errors['design.variants']} onChange={(next): void => setField('design', next)} />
          </Section>
        </div>
      )}

      {canEdit && (
        <div className="sticky bottom-4 flex justify-end">
          <button type="submit" className="btn-brand shadow-lg" disabled={isPending}>
            {isPending ? 'Guardando…' : 'Guardar sitio web'}
          </button>
        </div>
      )}
    </form>
  );
};

const HTTPS_URL = /^https:\/\/[^\s<>"]+$/;

// Configuración › Sitio web: name, logo, cover, colors, contact and cover texts of the institution's own site. Saving
// refreshes the cached site and the page around it, so the panel takes the new brand at once
export const SitePage = (): JSX.Element => {
  const page = useGetSite();
  // The suggested texts depend on the kind; the form starts again once the session tells it
  const { institutionType } = useWorkspace();
  const data = page.data;
  return (
    <AcademicPage context={null} titleId="site-title" title="Sitio web y marca" description="El nombre, logo, colores y datos de contacto que ven estudiantes, familias y visitantes. Mientras no guardes nada, el sitio usa la marca de la plataforma.">
      {page.error ? (
        <LoadError message={page.error} onRetry={page.reload} />
      ) : page.isLoading || !data ? (
        <PageSkeleton />
      ) : (
        <div className="space-y-6">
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
