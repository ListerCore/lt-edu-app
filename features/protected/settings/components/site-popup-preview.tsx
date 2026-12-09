'use client';

import { useState, type JSX, type ReactNode } from 'react';
import { Maximize2 } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import { popupItemOf } from '@/features/protected/announcements/data/announcements-data';
import type { SitePopupItem } from '@/features/protected/announcements/types';
import { SitePopupBody } from '@/features/public/news/components/site-popup-body';
import { SitePopupDialog } from '@/features/public/news/components/site-popup-dialog';
import { isHexColor } from '@/lib/brand';
import { POPUP_MAX_WIDTH, popupFrameStyles, popupLayoutOf, SITE_POPUP_VARIANTS } from '@/lib/site-popup';
import { cn } from '@/lib/utils';
import type { SitePopupPreviewProps } from '../types';

// Placeholder picture drawn in the browser (no upload, no network): a brand gradient with a centered headline, so the
// crop of the split template still shows it
const samplePicture = (color: string, title: string, portrait: boolean): string => {
  const [w, h] = portrait ? [800, 1000] : [1280, 720];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="#0f172a"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><circle cx="${w * 0.82}" cy="${h * 0.2}" r="${h * 0.22}" fill="#ffffff" fill-opacity="0.12"/><text x="${w / 2}" y="${h * 0.62}" text-anchor="middle" font-family="Arial, sans-serif" font-size="${portrait ? 84 : 76}" font-weight="700" fill="#ffffff">${title}</text><text x="${w / 2}" y="${h * 0.62 + (portrait ? 80 : 70)}" text-anchor="middle" font-family="Arial, sans-serif" font-size="${portrait ? 40 : 34}" fill="#ffffff" fill-opacity="0.8">Imagen de ejemplo</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

// Sample announcements for every template, used when nothing is featured yet (or to compare layouts)
const sampleItems = (color: string, until: string): SitePopupItem[] => [
  { id: 'sample-promo', kind: 'announcement', title: 'Matrícula 2027 abierta', body: 'Separa tu vacante para Inicial, Primaria y Secundaria.\nAtención presencial y virtual de lunes a sábado.', coverUrl: samplePicture(color, 'Matrícula 2027', false), featuredUntil: until, ctaLabel: 'Continuar', href: '#' },
  { id: 'sample-flyer', kind: 'announcement', title: 'Feria de ciencias', body: 'Este sábado en el patio principal. Ingreso libre para toda la familia.', coverUrl: samplePicture(color, 'Feria de ciencias', true), featuredUntil: until, ctaLabel: 'Ir', href: '#' },
  { id: 'sample-alert', kind: 'alert', title: 'Suspensión de clases presenciales este viernes', body: 'Por trabajos de mantenimiento eléctrico no habrá clases presenciales. Las clases virtuales se dictan en su horario habitual.', coverUrl: null, featuredUntil: until, ctaLabel: 'Continuar', href: '#' },
  { id: 'sample-notice', kind: 'notice', title: 'Entrega de libretas del primer bimestre', body: 'Las familias pueden recoger las libretas en secretaría o descargarlas desde la plataforma.', coverUrl: null, featuredUntil: null, ctaLabel: 'Ir', href: '#' },
];

// Static stand-in of the public home, so the blur and the veil have something to act on
const FakePage = ({ color, name }: { color: string; name: string }): JSX.Element => (
  <div className="absolute inset-0 bg-background" aria-hidden="true">
    <div className="flex items-center justify-between border-b border-border px-5 py-3">
      <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <span className="size-6 rounded-md" style={{ background: color }} />
        {name}
      </span>
      <span className="flex gap-4 text-xs text-muted-foreground">
        <span>Inicio</span>
        <span>Niveles</span>
        <span>Matrícula</span>
        <span>Contacto</span>
      </span>
    </div>
    <div className="px-5 pt-8">
      <div className="max-w-md space-y-3">
        <p className="text-3xl leading-tight font-bold text-foreground">Educación que acompaña a cada estudiante</p>
        <p className="text-sm text-muted-foreground">Clases en vivo, seguimiento personalizado y una comunidad que se involucra.</p>
        <span className="inline-flex h-9 items-center rounded-full px-4 text-sm font-semibold text-white" style={{ background: color }}>
          Ingresar a la plataforma
        </span>
      </div>
      <div className="mt-8 grid grid-cols-3 gap-3">
        {['Beneficios', 'Modalidades', 'Preguntas'].map((t) => (
          <div key={t} className="rounded-xl border border-border p-4">
            <span className="block size-6 rounded-md opacity-80" style={{ background: color }} />
            <p className="mt-3 text-sm font-semibold text-foreground">{t}</p>
            <p className="mt-1 text-xs text-muted-foreground">Texto de ejemplo del bloque de la portada.</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// Plain elements standing in for the Dialog's title and description (no Dialog around the preview)
const PlainTitle = ({ className, children }: { className?: string; children: ReactNode }): JSX.Element => <p className={cn('font-heading', className)}>{children}</p>;
const PlainDescription = ({ className, children }: { className?: string; children: ReactNode }): JSX.Element => <p className={className}>{children}</p>;

// Live preview of the home pop-up: the same body and frame styles as the published modal, drawn over a stand-in of the
// home page so every control shows at once. "Probar en pantalla completa" opens the real modal (ESC, focus trap,
// responsive) with the unsaved look
export const SitePopupPreview = ({ popup, featured, primaryColor, displayName }: SitePopupPreviewProps): JSX.Element => {
  const color = isHexColor(primaryColor) ? primaryColor : '#2563eb';
  // Fixed once: the sample deadline must not change between renders
  const [until] = useState(() => new Date(Date.now() + 10 * 24 * 3600 * 1000).toISOString());
  const real = featured.map(popupItemOf);
  const samples = sampleItems(color, until);
  const options = [...real, ...samples];
  const [selectedId, setSelectedId] = useState<string>(() => options[0]?.id ?? 'sample-promo');
  const [fullScreen, setFullScreen] = useState(false);
  const item = options.find(({ id }) => id === selectedId) ?? options[0];
  const layout = popupLayoutOf(popup, { kind: item.kind, hasCover: Boolean(item.coverUrl) });
  const frame = popupFrameStyles(popup);
  const layoutLabel = layout === 'classic' ? 'Diseño original' : (SITE_POPUP_VARIANTS.find(({ key }) => key === layout)?.label ?? layout);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <label className="min-w-0 flex-1 space-y-1">
          <span className="block text-xs font-semibold text-foreground">Contenido de la vista previa</span>
          <select value={item.id} onChange={(e): void => setSelectedId(e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm">
            {real.length > 0 && (
              <optgroup label="Comunicados vigentes (reales)">
                {real.map(({ id, title }) => (
                  <option key={id} value={id}>
                    {title}
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label="Ejemplos">
              <option value="sample-promo">Promoción con imagen horizontal</option>
              <option value="sample-flyer">Flyer vertical</option>
              <option value="sample-alert">Aviso urgente sin imagen</option>
              <option value="sample-notice">Comunicado sin imagen</option>
            </optgroup>
          </select>
        </label>
        <button type="button" onClick={(): void => setFullScreen(true)} className="btn-alt h-9 px-3 text-xs">
          <MorphIcon icon={Maximize2} size={13} />
          Probar en pantalla completa
        </button>
      </div>

      {/* inert: the drawn buttons are a picture of the modal, keyboard focus skips them (the full-screen test is real) */}
      <div className="relative h-[34rem] overflow-hidden rounded-xl border border-border" inert>
        <FakePage color={color} name={displayName || 'Nombre de la institución'} />
        {/* Same veil and window styles as the published Dialog; without a configured look, its original classes */}
        <div className={cn('absolute inset-0', !frame && 'bg-black/10 backdrop-blur-xs')} style={frame?.overlay} />
        <div className="absolute inset-0 flex items-center justify-center p-4">
          <div className={cn('max-h-full w-full overflow-y-auto bg-popover text-sm text-popover-foreground', !frame && 'rounded-xl ring-1 ring-foreground/10')} style={{ ...frame?.panel, maxWidth: frame ? `${POPUP_MAX_WIDTH[layout]}px` : '42rem' }}>
            <SitePopupBody item={item} layout={layout} index={0} count={1} onSelect={(): void => undefined} onClose={(): void => undefined} preview Title={PlainTitle} Description={PlainDescription} />
          </div>
        </div>
        <span className="absolute top-3 right-3 rounded-full bg-background/90 px-2.5 py-1 text-[11px] font-semibold text-foreground shadow-sm">{layoutLabel}</span>
      </div>
      <p className="text-xs text-muted-foreground">Los cambios se ven al instante aquí; en el sitio se aplican al pulsar «Guardar sitio web».</p>

      <SitePopupDialog open={fullScreen} items={[item]} popupStyle={popup} onClose={(): void => setFullScreen(false)} />
    </div>
  );
};
