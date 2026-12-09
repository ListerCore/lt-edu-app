'use client';

import { useId, type JSX } from 'react';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Clapperboard, ExternalLink, Film, Image as ImageIcon, Maximize, Pause, Play, Plus, Trash2, Volume2 } from 'lucide';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { MorphIcon } from '@/components/ui/morph-icon';
import { Switch } from '@/components/ui/switch';
import { controlClassName } from '@/features/protected/academic/components/academic-ui';
import { extractYouTubeId, HERO_LOGO_POSITIONS, HERO_MEDIA_CONTROLS, parseHeroMediaRadiusPx, SITE_HERO_LIMITS, youTubeThumbnailUrl } from '@/lib/site-sections';
import type { SiteHeroMediaConfig, SiteHeroSlide } from '@/lib/types';
import { cn } from '@/lib/utils';
import { RadiusSliderPreview } from './radius-slider-preview';
import { SiteImageUploadButton } from './site-image-upload-button';

interface SiteHeroSlidesEditorProps {
  slides: SiteHeroSlide[];
  media: SiteHeroMediaConfig;
  canEdit: boolean;
  slidesError?: string;
  mediaError?: string;
  onSlidesChange: (next: SiteHeroSlide[]) => void;
  onMediaChange: (next: SiteHeroMediaConfig) => void;
}

const SLIDE_TYPES: Array<{ key: SiteHeroSlide['kind']; label: string; icon: typeof ImageIcon }> = [
  { key: 'youtube', label: 'YouTube', icon: Clapperboard },
  { key: 'video', label: 'Video directo', icon: Film },
  { key: 'image', label: 'Imagen', icon: ImageIcon },
];

// Multimedia gallery & player configurator for the split cover: supports YouTube embeds (auto-detected on paste),
// direct .mp4/.webm videos, and images, plus dock/overlay controls and institutional logo overlay placement.
export const SiteHeroSlidesEditor = ({ slides, media, canEdit, slidesError, mediaError, onSlidesChange, onMediaChange }: SiteHeroSlidesEditorProps): JSX.Element => {
  const uid = useId();
  const setSlide = (i: number, patch: Partial<SiteHeroSlide>): void => onSlidesChange(slides.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const moveSlide = (from: number, to: number): void => {
    if (to < 0 || to >= slides.length) return;
    const next = [...slides];
    const [s] = next.splice(from, 1);
    next.splice(to, 0, s);
    onSlidesChange(next);
  };

  return (
    <fieldset disabled={!canEdit} className="space-y-5 border-t border-border pt-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <legend className="text-sm font-semibold text-foreground">Reproductor y galería multimedia (hasta {SITE_HERO_LIMITS.slides})</legend>
          <p className="mt-0.5 text-xs text-muted-foreground">Una sola imagen se muestra limpia (solo estética); varias imágenes activan el carrusel; los videos activan reproducir, silenciar y pantalla completa.</p>
        </div>
      </div>

      {/* Player & Overlay Controls */}
      <div className="space-y-4 rounded-xl border border-border bg-background p-4">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-foreground">Estilo de controles del reproductor</span>
            <div role="radiogroup" aria-label="Estilo de controles del reproductor" className="grid gap-2 sm:grid-cols-3">
              {HERO_MEDIA_CONTROLS.map(({ key, label, hint }) => (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={media.controlsMode === key}
                  onClick={(): void => onMediaChange({ ...media, controlsMode: key })}
                  title={hint}
                  className={cn(
                    'rounded-lg border px-2.5 py-2 text-left text-xs transition-colors',
                    media.controlsMode === key ? 'border-brand bg-brand-soft font-semibold text-foreground' : 'border-border text-muted-foreground hover:bg-secondary hover:text-foreground',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-foreground">Escudo sobre la multimedia</span>
            <div role="radiogroup" aria-label="Posición del escudo" className="grid grid-cols-3 gap-1.5 rounded-lg bg-secondary p-1">
              {HERO_LOGO_POSITIONS.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={media.logoPosition === key}
                  onClick={(): void => onMediaChange({ ...media, logoPosition: key })}
                  className={cn('rounded-md px-2 py-1.5 text-xs font-medium transition-colors', media.logoPosition === key ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground')}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <RadiusSliderPreview
              label="Redondeo de la foto / marco de portada"
              description="Desliza la barra o ingresa los píxeles exactos y observa la curvatura en vivo."
              valuePx={parseHeroMediaRadiusPx(media.radius)}
              max={48}
              previewVariant="media"
              disabled={!canEdit}
              onChangePx={(px): void => onMediaChange({ ...media, radius: `${px}px` })}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <label className="flex items-center gap-2 text-xs text-foreground">
              <Switch checked={!media.hideCounter} disabled={!canEdit} onCheckedChange={(next): void => onMediaChange({ ...media, hideCounter: !next })} />
              Mostrar contador (1/3)
            </label>
            <label className="flex items-center gap-2 text-xs text-foreground">
              <Switch checked={!media.hideCenterPlay} disabled={!canEdit} onCheckedChange={(next): void => onMediaChange({ ...media, hideCenterPlay: !next })} />
              Botón central Play/Pausa en videos
            </label>
            <label className="flex items-center gap-2 text-xs text-foreground">
              <Switch checked={!media.disableAutoplay} disabled={!canEdit} onCheckedChange={(next): void => onMediaChange({ ...media, disableAutoplay: !next })} />
              Autoplay silenciado al cargar
            </label>
          </div>

          {media.controlsMode === 'dock' && (
            <div aria-hidden="true" className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2 py-1">
              <span className="flex size-5 items-center justify-center rounded-full bg-brand-solid text-white">
                <MorphIcon icon={ChevronLeft} size={10} />
              </span>
              <span className="flex size-5 items-center justify-center rounded-full bg-rose-700 text-white">
                <MorphIcon icon={Pause} size={10} />
              </span>
              <span className="inline-flex h-5 items-center gap-1 rounded-full bg-brand-solid px-2 text-[9px] font-semibold text-white">
                <MorphIcon icon={Volume2} size={10} />
                Silenciar
              </span>
              <span className="flex size-5 items-center justify-center rounded-full bg-brand-solid text-white">
                <MorphIcon icon={ChevronRight} size={10} />
              </span>
              <span className="flex size-5 items-center justify-center rounded-full bg-emerald-600 text-white">
                <MorphIcon icon={Maximize} size={10} />
              </span>
            </div>
          )}
        </div>
        {mediaError && <p className="text-sm text-destructive">{mediaError}</p>}
      </div>

      {/* Empty state quick-add callout */}
      {slides.length === 0 && canEdit && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-dashed border-border bg-background/80 p-4 sm:flex-row sm:items-center">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-foreground">Aún no agregaste fotos ni videos</p>
            <p className="text-xs text-muted-foreground">Añade videos de YouTube, clips MP4 o fotos para activar el reproductor de la portada dividida.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={(): void => onSlidesChange([{ kind: 'youtube', url: '', alt: '', posterUrl: '', caption: '' }])} className="btn-alt h-8 px-3 text-xs">
              <MorphIcon icon={Plus} size={13} />
              Video de YouTube
            </button>
            <button type="button" onClick={(): void => onSlidesChange([{ kind: 'video', url: '', alt: '', posterUrl: '', caption: '' }])} className="btn-alt h-8 px-3 text-xs">
              <MorphIcon icon={Plus} size={13} />
              Video MP4 / WebM
            </button>
            <button type="button" onClick={(): void => onSlidesChange([{ kind: 'image', url: '', alt: '', posterUrl: '', caption: '' }])} className="btn-alt h-8 px-3 text-xs">
              <MorphIcon icon={Plus} size={13} />
              Imagen
            </button>
          </div>
        </div>
      )}

      {/* Slides List */}
      {slides.length > 0 && (
        <ol className="space-y-3">
          {slides.map((sl, i): JSX.Element => {
            const ytId = sl.kind === 'youtube' || sl.kind === 'video' ? extractYouTubeId(sl.url) : '';
            const previewUrl = sl.kind === 'youtube' && ytId ? youTubeThumbnailUrl(ytId) : sl.kind === 'image' && sl.url.startsWith('https://') ? sl.url : sl.posterUrl.startsWith('https://') ? sl.posterUrl : '';
            return (
              <li key={i} className="space-y-3 rounded-xl border border-border bg-background p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">Elemento {i + 1}</span>
                    <div role="radiogroup" aria-label={`Tipo del elemento ${i + 1}`} className="flex gap-1 rounded-lg bg-secondary p-0.5">
                      {SLIDE_TYPES.map(({ key, label, icon }) => (
                        <button
                          key={key}
                          type="button"
                          role="radio"
                          aria-checked={sl.kind === key}
                          onClick={(): void => setSlide(i, { kind: key })}
                          className={cn('inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors', sl.kind === key ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground')}
                        >
                          <MorphIcon icon={icon} size={13} />
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <span className="flex items-center gap-1">
                    <button type="button" aria-label={`Subir elemento ${i + 1}`} disabled={!canEdit || i === 0} onClick={(): void => moveSlide(i, i - 1)} className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-30">
                      <MorphIcon icon={ArrowUp} size={15} />
                    </button>
                    <button type="button" aria-label={`Bajar elemento ${i + 1}`} disabled={!canEdit || i === slides.length - 1} onClick={(): void => moveSlide(i, i + 1)} className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-30">
                      <MorphIcon icon={ArrowDown} size={15} />
                    </button>
                    <button type="button" aria-label={`Quitar elemento ${i + 1}`} disabled={!canEdit} onClick={(): void => onSlidesChange(slides.filter((_, j) => j !== i))} className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-30">
                      <MorphIcon icon={Trash2} size={15} />
                    </button>
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-[1fr_7.5rem]">
                  <div className="space-y-3">
                    <FormField id={`${uid}-slide-url-${i}`} label={sl.kind === 'youtube' ? 'Enlace de YouTube' : sl.kind === 'video' ? 'URL directa del video (.mp4 / .webm)' : 'URL de la imagen'} hint={sl.kind === 'youtube' ? 'youtube.com/watch?v=…, youtu.be/… o /shorts/…' : undefined}>
                      {/* Images may also be uploaded (optimized to WebP); the pasted address keeps working */}
                      <div className="flex items-center gap-2">
                        <Input
                          id={`${uid}-slide-url-${i}`}
                          value={sl.url}
                          maxLength={SITE_HERO_LIMITS.url}
                          inputMode="url"
                          placeholder={sl.kind === 'youtube' ? 'https://www.youtube.com/watch?v=…' : sl.kind === 'video' ? 'https://…/recorrido.mp4' : 'https://…/aula.jpg'}
                          onChange={(e): void => {
                            const nextUrl = e.target.value;
                            const detectedYt = extractYouTubeId(nextUrl);
                            // Auto-switch from direct video to YouTube when a YouTube URL is pasted
                            if (sl.kind === 'video' && detectedYt) setSlide(i, { kind: 'youtube', url: nextUrl });
                            else setSlide(i, { url: nextUrl });
                          }}
                          className={cn(controlClassName, 'min-w-0 flex-1')}
                        />
                        {sl.kind === 'image' && <SiteImageUploadButton label={`imagen del elemento ${i + 1}`} disabled={!canEdit} maxDimension={1920} onUploaded={(url): void => setSlide(i, { url })} />}
                      </div>
                    </FormField>

                    {sl.kind === 'youtube' && ytId && (
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                          Video de YouTube detectado: <code className="font-mono">{ytId}</code>
                        </p>
                        <a href={`https://www.youtube.com/watch?v=${ytId}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline">
                          Abrir en YouTube
                          <MorphIcon icon={ExternalLink} size={12} />
                        </a>
                      </div>
                    )}

                    <div className="grid gap-3 sm:grid-cols-2">
                      <FormField id={`${uid}-slide-caption-${i}`} label="Título visible (opcional)">
                        <Input id={`${uid}-slide-caption-${i}`} value={sl.caption} maxLength={SITE_HERO_LIMITS.slideCaption} placeholder="Ej.: Termina tu secundaria" onChange={(e): void => setSlide(i, { caption: e.target.value })} className={controlClassName} />
                      </FormField>
                      <FormField id={`${uid}-slide-alt-${i}`} label={sl.kind === 'image' ? 'Descripción accesible (obligatoria)' : 'Descripción (opcional)'}>
                        <Input id={`${uid}-slide-alt-${i}`} value={sl.alt} maxLength={SITE_HERO_LIMITS.alt} placeholder={sl.kind === 'image' ? 'Estudiantes en clase virtual' : 'Resumen del video'} onChange={(e): void => setSlide(i, { alt: e.target.value })} className={controlClassName} />
                      </FormField>
                    </div>

                    {sl.kind === 'video' && (
                      <FormField id={`${uid}-slide-poster-${i}`} label="Imagen previa del video (opcional)">
                        <div className="flex items-center gap-2">
                          <Input id={`${uid}-slide-poster-${i}`} value={sl.posterUrl} maxLength={SITE_HERO_LIMITS.url} inputMode="url" placeholder="https://…/portada.jpg" onChange={(e): void => setSlide(i, { posterUrl: e.target.value })} className={cn(controlClassName, 'min-w-0 flex-1')} />
                          <SiteImageUploadButton label={`imagen previa del elemento ${i + 1}`} disabled={!canEdit} maxDimension={1920} onUploaded={(posterUrl): void => setSlide(i, { posterUrl })} />
                        </div>
                      </FormField>
                    )}
                  </div>

                  {/* Mini thumbnail preview */}
                  <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-lg border border-dashed border-border bg-surface sm:aspect-auto sm:h-full">
                    {previewUrl ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element -- live admin thumbnail preview */}
                        <img src={previewUrl} alt="Vista previa" className="size-full object-cover" />
                        {(sl.kind === 'youtube' || sl.kind === 'video') && (
                          <span className="pointer-events-none absolute flex size-8 items-center justify-center rounded-full bg-black/60 text-white ring-1 ring-white/40">
                            <MorphIcon icon={Play} size={14} />
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="px-2 text-center text-[11px] text-muted-foreground">{sl.kind === 'video' ? 'Video directo' : 'Sin vista previa'}</span>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {slidesError && <p className="text-sm text-destructive">{slidesError}</p>}

      {canEdit && slides.length < SITE_HERO_LIMITS.slides && (
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={(): void => onSlidesChange([...slides, { kind: 'youtube', url: '', alt: '', posterUrl: '', caption: '' }])} className="btn-alt h-9 px-3.5 text-sm">
            <MorphIcon icon={Plus} size={15} />
            Agregar video de YouTube
          </button>
          <button type="button" onClick={(): void => onSlidesChange([...slides, { kind: 'image', url: '', alt: '', posterUrl: '', caption: '' }])} className="btn-alt h-9 px-3.5 text-sm">
            <MorphIcon icon={Plus} size={15} />
            Agregar imagen o MP4
          </button>
        </div>
      )}
    </fieldset>
  );
};
