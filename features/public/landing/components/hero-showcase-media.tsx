'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, useSyncExternalStore, type JSX, type KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight, Maximize, Minimize, Pause, Play, Volume2, VolumeX } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import { extractYouTubeId, resolveHeroMediaRadiusCss } from '@/lib/site-sections';
import type { SiteHeroMediaConfig, SiteHeroSlide } from '@/lib/types';
import { cn } from '@/lib/utils';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
const YT_EMBED_ORIGIN = 'https://www.youtube-nocookie.com';

// Whether the visitor asked for less motion or to save data: then no video or carousel auto-starts
const subscribeMotion = (onChange: () => void): (() => void) => {
  const media = window.matchMedia(REDUCED_MOTION);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};
const calmSnapshot = (): boolean => window.matchMedia(REDUCED_MOTION).matches || Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

type FullscreenDocument = Document & { webkitFullscreenEnabled?: boolean; webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void };
type FullscreenElement = HTMLElement & { webkitRequestFullscreen?: () => void };
type IOSVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

const subscribeFullscreen = (onChange: () => void): (() => void) => {
  document.addEventListener('fullscreenchange', onChange);
  document.addEventListener('webkitfullscreenchange', onChange);
  return () => {
    document.removeEventListener('fullscreenchange', onChange);
    document.removeEventListener('webkitfullscreenchange', onChange);
  };
};
const fullscreenElement = (): Element | null => document.fullscreenElement ?? (document as FullscreenDocument).webkitFullscreenElement ?? null;
const fullscreenEnabled = (): boolean => Boolean(document.fullscreenEnabled || (document as FullscreenDocument).webkitFullscreenEnabled);
const noSubscribe = (): (() => void) => () => undefined;
const pageOrigin = (): string => window.location.origin;

const overlayControl = 'flex size-9 shrink-0 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md transition-colors hover:bg-black/75 focus-visible:ring-3 focus-visible:ring-white/70 focus-visible:outline-none';
const dockCircle = 'flex size-10 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition-transform hover:scale-105 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none';

// Media panel of the split cover:
// - Single image: clean, purely aesthetic rounded frame (no control dock or buttons).
// - Multiple images: functional carousel with prev/next arrows, dots, play/pause auto-advance, and fullscreen/expand.
// - Video / YouTube: functional play/pause, mute/unmute (when audio exists), and fullscreen/expand.
export const HeroShowcaseMedia = ({ slides, logo, name, config }: { slides: SiteHeroSlide[]; logo: string; name: string; config?: SiteHeroMediaConfig }): JSX.Element => {
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [carouselPlaying, setCarouselPlaying] = useState<boolean | null>(null);
  const [hovered, setHovered] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [failed, setFailed] = useState<Record<number, boolean>>({});
  const calm = useSyncExternalStore(subscribeMotion, calmSnapshot, () => true);
  const origin = useSyncExternalStore(noSubscribe, pageOrigin, () => '');
  const canFullscreenPage = useSyncExternalStore(noSubscribe, fullscreenEnabled, () => false);
  const isFullscreen = useSyncExternalStore(subscribeFullscreen, () => fullscreenElement() !== null && fullscreenElement() === frame.current, () => false);

  const controlsMode = config?.controlsMode ?? 'dock';
  const logoPos = config?.logoPosition ?? 'top_right';
  const radiusCss = resolveHeroMediaRadiusCss(config?.radius);
  const showCounter = !config?.hideCounter;
  const showCenterPlay = !config?.hideCenterPlay;
  const autoplayAllowed = !calm && !config?.disableAutoplay;

  const count = slides.length;
  const many = count > 1;
  const slide = slides[index] ?? slides[0];
  const ytId = slide.kind === 'youtube' || slide.kind === 'video' ? extractYouTubeId(slide.url) : '';
  const isYouTube = Boolean(ytId);
  const isDirectVideo = slide.kind === 'video' && !isYouTube;
  const isPlayable = isDirectVideo || isYouTube;
  // A single static photo stays completely clean with zero media controls
  const isSingleImage = !many && !isPlayable;
  const isCarouselImage = many && !isPlayable;
  const isCarouselRunning = isCarouselImage && (carouselPlaying ?? autoplayAllowed);
  const isFull = isFullscreen || expanded;

  const sendYouTubeCommand = (func: 'playVideo' | 'pauseVideo' | 'mute' | 'unMute'): void => {
    iframeRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), YT_EMBED_ORIGIN);
  };

  // Multi-image carousel slideshow timer (pauses on hover, focus, or fullscreen overlay)
  useEffect(() => {
    if (!isCarouselRunning || hovered || isFull) return undefined;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isCarouselRunning, hovered, isFull, count]);

  // Listen to YouTube IFrame API state/mute updates from youtube-nocookie.com
  useEffect(() => {
    if (!isYouTube) return undefined;
    const onMessage = (event: MessageEvent): void => {
      if (event.origin !== YT_EMBED_ORIGIN || typeof event.data !== 'string') return;
      try {
        const payload = JSON.parse(event.data) as { event?: string; info?: { playerState?: number; muted?: boolean } };
        if (payload.event === 'infoDelivery' && payload.info) {
          if (typeof payload.info.playerState === 'number') {
            setPlaying(payload.info.playerState === 1);
          }
          if (typeof payload.info.muted === 'boolean') {
            setMuted(payload.info.muted);
          }
        }
      } catch {
        // Ignore non-JSON YouTube widget frames
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [isYouTube]);

  // Close lightbox fullscreen fallback on Escape
  useEffect(() => {
    if (!expanded) return undefined;
    const onKey = (e: globalThis.KeyboardEvent): void => {
      if (e.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded]);

  const go = (next: number): void => {
    video.current?.pause();
    if (isYouTube) sendYouTubeCommand('pauseVideo');
    setPlaying(false);
    setIndex((next + count) % count);
  };

  const togglePlay = (): void => {
    if (isCarouselImage) {
      setCarouselPlaying(!isCarouselRunning);
      return;
    }
    if (isYouTube) {
      const nextPlay = !playing;
      sendYouTubeCommand(nextPlay ? 'playVideo' : 'pauseVideo');
      setPlaying(nextPlay);
      return;
    }
    const v = video.current;
    if (!v) return;
    if (v.paused) void v.play().catch(() => setPlaying(false));
    else v.pause();
  };

  const toggleMute = (): void => {
    const nextMuted = !muted;
    if (isYouTube) {
      sendYouTubeCommand(nextMuted ? 'mute' : 'unMute');
    } else if (video.current) {
      video.current.muted = nextMuted;
    }
    setMuted(nextMuted);
  };

  const toggleFullscreen = (): void => {
    if (expanded) {
      setExpanded(false);
      return;
    }
    const doc = document as FullscreenDocument;
    if (fullscreenElement()) {
      if (document.exitFullscreen) void document.exitFullscreen();
      else doc.webkitExitFullscreen?.();
      return;
    }
    const el = frame.current as FullscreenElement | null;
    if (el && canFullscreenPage) {
      const res = el.requestFullscreen ? el.requestFullscreen() : undefined;
      if (res && typeof res.catch === 'function') {
        void res.catch(() => setExpanded(true));
        return;
      }
      if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
        return;
      }
    }
    const iosVid = video.current as IOSVideo | null;
    if (iosVid?.webkitEnterFullscreen) {
      iosVid.webkitEnterFullscreen();
      return;
    }
    // Reliable in-page fullscreen fallback for images/YouTube when native fullscreen is blocked
    setExpanded(true);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>): void => {
    if (!many) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(index - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(index + 1);
    }
  };

  const ytOriginParam = origin ? `&origin=${encodeURIComponent(origin)}` : '';
  const ytEmbedUrl = isYouTube ? `${YT_EMBED_ORIGIN}/embed/${ytId}?enablejsapi=1&playsinline=1&rel=0&modestbranding=1&mute=1${autoplayAllowed ? '&autoplay=1' : ''}${ytOriginParam}` : '';
  const hasControls = !isSingleImage;
  const activePlaying = isCarouselImage ? isCarouselRunning : playing;

  return (
    <div
      ref={frame}
      onMouseEnter={(): void => setHovered(true)}
      onMouseLeave={(): void => setHovered(false)}
      onFocusCapture={(): void => setHovered(true)}
      onBlurCapture={(): void => setHovered(false)}
      onKeyDown={handleKeyDown}
      tabIndex={many ? 0 : undefined}
      className={cn(
        'flex flex-col gap-3 outline-none',
        expanded && !isFullscreen && 'fixed inset-0 z-50 justify-center bg-black/95 p-4 md:p-8',
        isFullscreen && 'h-full justify-center bg-black p-4',
      )}
    >
      <div
        role="region"
        aria-roledescription="carrusel"
        aria-label={`Fotos y videos de ${name}`}
        style={!isFull ? { borderRadius: radiusCss } : undefined}
        className={cn(
          'group/media relative w-full overflow-hidden bg-secondary',
          isFull ? 'mx-auto max-h-[82vh] max-w-6xl flex-1 rounded-xl' : 'aspect-video shadow-(--site-shadow) lg:aspect-[16/10]',
        )}
      >
        <div key={index} role="group" aria-roledescription="elemento" aria-label={`${index + 1} de ${count}`} className="absolute inset-0">
          {isYouTube ? (
            <iframe
              ref={iframeRef}
              src={ytEmbedUrl}
              title={slide.caption || slide.alt || `Video de ${name}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              onLoad={(): void => {
                iframeRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1 }), YT_EMBED_ORIGIN);
                if (autoplayAllowed) {
                  setPlaying(true);
                  sendYouTubeCommand('playVideo');
                }
              }}
              className="size-full border-0 bg-black"
            />
          ) : isDirectVideo ? (
            failed[index] ? (
              <p className="flex size-full items-center justify-center p-6 text-center text-sm text-muted-foreground">No se pudo cargar el video.</p>
            ) : (
              <video
                ref={video}
                src={slide.url}
                poster={slide.posterUrl || undefined}
                preload="metadata"
                playsInline
                muted={muted}
                loop
                autoPlay={autoplayAllowed}
                aria-label={slide.alt || `Video de ${name}`}
                onPlay={(): void => setPlaying(true)}
                onPause={(): void => setPlaying(false)}
                onError={(): void => setFailed((f) => ({ ...f, [index]: true }))}
                className={cn('size-full bg-black', isFull ? 'object-contain' : 'object-cover')}
              />
            )
          ) : (
            <Image src={slide.url} alt={slide.alt} fill priority={index === 0} unoptimized sizes="(min-width: 1024px) 50vw, 100vw" className={isFull ? 'object-contain' : 'object-cover'} />
          )}
        </div>

        {/* Center circular Play/Pause overlay for videos */}
        {isPlayable && showCenterPlay && !failed[index] && (
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? 'Pausar el video' : 'Reproducir el video'}
            className={cn(
              'absolute top-1/2 left-1/2 z-10 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white shadow-lg ring-2 ring-white/30 backdrop-blur-md transition-all hover:scale-105 hover:bg-black/75 focus-visible:ring-3 focus-visible:ring-white focus-visible:outline-none',
              playing ? 'opacity-0 group-hover/media:opacity-100 focus-visible:opacity-100' : 'opacity-100',
            )}
          >
            <MorphIcon icon={playing ? Pause : Play} size={22} />
          </button>
        )}

        {/* Institutional logo overlay */}
        {logo && logoPos !== 'none' && (
          <span
            className={cn(
              'pointer-events-none absolute z-10 flex size-12 items-center justify-center rounded-(--site-radius-sm) bg-background/85 p-1.5 shadow-sm backdrop-blur-md md:size-14',
              logoPos === 'top_left' ? 'top-3 left-3' : many && showCounter ? 'top-11 right-3' : 'top-3 right-3',
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- external logo, already sized by Cloudinary */}
            <img src={logo} alt={`Escudo de ${name}`} className="size-full object-contain" />
          </span>
        )}

        {/* Slide counter badge (only when >1 item) */}
        {many && showCounter && (
          <span aria-hidden="true" className="absolute top-3 right-3 z-10 rounded-full bg-brand-solid/90 px-2.5 py-0.5 text-xs font-bold text-white tabular-nums shadow-sm backdrop-blur-md">
            {index + 1}/{count}
          </span>
        )}

        {/* Optional visible caption */}
        {slide.caption && (
          <span className={cn('pointer-events-none absolute left-3 z-10 max-w-[75%] truncate rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white backdrop-blur-md', hasControls && controlsMode === 'overlay' ? 'bottom-14' : 'bottom-3')}>
            {slide.caption}
          </span>
        )}

        <p aria-live="polite" className="sr-only">
          {many ? `Elemento ${index + 1} de ${count}${isPlayable ? ', video' : ''}` : ''}
        </p>

        {/* Inside overlay controls (overlay or minimal mode; omitted on single static image) */}
        {hasControls && controlsMode !== 'dock' && (
          <div className="absolute inset-x-0 bottom-0 z-10 flex items-center gap-2 bg-linear-to-t from-black/60 to-transparent px-3 pt-8 pb-3">
            {many && (
              <>
                <button type="button" onClick={(): void => go(index - 1)} aria-label="Elemento anterior" className={overlayControl}>
                  <MorphIcon icon={ChevronLeft} size={18} />
                </button>
                <div className="flex items-center gap-1.5">
                  {slides.map(
                    (_, i): JSX.Element => (
                      <button key={i} type="button" onClick={(): void => go(i)} aria-label={`Ver elemento ${i + 1} de ${count}`} aria-current={i === index ? 'true' : undefined} className="flex size-6 items-center justify-center rounded-full focus-visible:ring-3 focus-visible:ring-white/70 focus-visible:outline-none">
                        <span aria-hidden="true" className={cn('block h-2 rounded-full bg-white transition-all motion-reduce:transition-none', i === index ? 'w-5' : 'w-2 opacity-55')} />
                      </button>
                    ),
                  )}
                </div>
                <button type="button" onClick={(): void => go(index + 1)} aria-label="Elemento siguiente" className={overlayControl}>
                  <MorphIcon icon={ChevronRight} size={18} />
                </button>
              </>
            )}
            <span className="flex-1" />
            {controlsMode === 'overlay' && !failed[index] && (isPlayable || isCarouselImage) && (
              <button type="button" onClick={togglePlay} aria-label={activePlaying ? (isCarouselImage ? 'Pausar carrusel' : 'Pausar el video') : isCarouselImage ? 'Reproducir carrusel' : 'Reproducir el video'} className={overlayControl}>
                <MorphIcon icon={activePlaying ? Pause : Play} size={16} />
              </button>
            )}
            {controlsMode === 'overlay' && isPlayable && !failed[index] && (
              <button type="button" onClick={toggleMute} aria-label={muted ? 'Activar el sonido' : 'Silenciar el video'} aria-pressed={!muted} className={overlayControl}>
                <MorphIcon icon={muted ? VolumeX : Volume2} size={16} />
              </button>
            )}
            {controlsMode === 'overlay' && (
              <button type="button" onClick={toggleFullscreen} aria-label={isFull ? 'Salir de pantalla completa' : 'Ver en pantalla completa'} className={overlayControl}>
                <MorphIcon icon={isFull ? Minimize : Maximize} size={16} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* External rounded control dock below the frame (only for videos or multi-item carousels; never on single static photo) */}
      {hasControls && controlsMode === 'dock' && (
        <div className={cn('flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-(--site-card-border) bg-(--site-card) px-3 py-2.5 shadow-(--site-shadow)', isFull && 'mx-auto w-full max-w-lg')}>
          {many && (
            <button type="button" onClick={(): void => go(index - 1)} aria-label="Elemento anterior" className={cn(dockCircle, 'bg-brand-solid')}>
              <MorphIcon icon={ChevronLeft} size={18} />
            </button>
          )}
          {!failed[index] && (isPlayable || isCarouselImage) && (
            <button
              type="button"
              onClick={togglePlay}
              aria-label={activePlaying ? (isCarouselImage ? 'Pausar carrusel' : 'Pausar el video') : isCarouselImage ? 'Reproducir carrusel' : 'Reproducir el video'}
              className={cn(dockCircle, 'bg-rose-700 hover:bg-rose-800')}
            >
              <MorphIcon icon={activePlaying ? Pause : Play} size={16} />
            </button>
          )}
          {isPlayable && !failed[index] && (
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Activar el sonido' : 'Silenciar el video'}
              aria-pressed={!muted}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-brand-solid px-4 text-xs font-semibold text-white shadow-sm transition-transform hover:scale-105 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <MorphIcon icon={muted ? VolumeX : Volume2} size={15} />
              <span>{muted ? 'Activar sonido' : 'Silenciar'}</span>
            </button>
          )}
          {many && (
            <div className="flex items-center gap-1.5 px-1.5">
              {slides.map(
                (_, i): JSX.Element => (
                  <button key={i} type="button" onClick={(): void => go(i)} aria-label={`Ver elemento ${i + 1} de ${count}`} aria-current={i === index ? 'true' : undefined} className="flex size-5 items-center justify-center rounded-full focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
                    <span aria-hidden="true" className={cn('block h-2 rounded-full transition-all motion-reduce:transition-none', i === index ? 'w-5 bg-brand-solid' : 'w-2 bg-muted-foreground/35')} />
                  </button>
                ),
              )}
            </div>
          )}
          {many && (
            <button type="button" onClick={(): void => go(index + 1)} aria-label="Elemento siguiente" className={cn(dockCircle, 'bg-brand-solid')}>
              <MorphIcon icon={ChevronRight} size={18} />
            </button>
          )}
          <button type="button" onClick={toggleFullscreen} aria-label={isFull ? 'Salir de pantalla completa' : 'Ver en pantalla completa'} className={cn(dockCircle, 'bg-emerald-600 hover:bg-emerald-700')}>
            <MorphIcon icon={isFull ? Minimize : Maximize} size={16} />
          </button>
        </div>
      )}
    </div>
  );
};
