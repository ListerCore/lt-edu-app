'use client';

import { useRef, useState, useSyncExternalStore, type JSX } from 'react';
import { Pause, Play } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';

// Wide screens whose owner did not ask for less motion: phones keep the photo and never download the video
const QUERY = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)';

const subscribe = (onChange: () => void): (() => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};

const savesData = (): boolean => Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

// Silent looping video over the cover photo, which stays underneath until the first frame is ready (and for good if the
// video fails), with a button to pause it
export const HeroVideo = ({ src }: { src: string }): JSX.Element | null => {
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const allowed = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches && !savesData(),
    () => false,
  );
  if (!allowed) return null;

  const toggle = (): void => {
    if (paused) void video.current?.play();
    else video.current?.pause();
  };

  return (
    <>
      <video ref={video} src={src} autoPlay muted loop playsInline aria-hidden="true" tabIndex={-1} onPlaying={(): void => setReady(true)} onPlay={(): void => setPaused(false)} onPause={(): void => setPaused(true)} className={`absolute inset-0 -z-20 size-full object-cover transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`} />
      {ready && (
        <button type="button" onClick={toggle} aria-label={paused ? 'Reproducir el video de fondo' : 'Pausar el video de fondo'} className="absolute top-24 right-6 z-10 flex size-10 items-center justify-center rounded-full border border-white/25 bg-black/35 text-white backdrop-blur-md transition-colors hover:bg-black/55 md:right-8">
          <MorphIcon icon={paused ? Play : Pause} size={16} />
        </button>
      )}
    </>
  );
};
