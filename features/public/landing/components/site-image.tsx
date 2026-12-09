'use client';

import { useState, type JSX } from 'react';
import { cn } from '@/lib/utils';

// Optional image of a home block or card (Configuración › Sitio web › Secciones): any https address the platform or
// dirección pasted. Lazy and decoded off the main thread; if it fails to load it disappears instead of showing a
// broken picture. Aspect, fit and corners come from the block's visual editor (app/globals.css, .site-image)
export const SiteImage = ({ src, alt, className }: { src: string | undefined; alt: string; className?: string }): JSX.Element | null => {
  const [failed, setFailed] = useState<string>('');
  const url = (src ?? '').trim();
  const allowed = url.startsWith('https://') || url.startsWith('/api/files/sites/');
  if (!allowed || failed === url) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- arbitrary https hosts chosen by the institution; next/image would need each one allowed
    <img src={url} alt={alt} loading="lazy" decoding="async" onError={(): void => setFailed(url)} className={cn('site-image block aspect-video w-full rounded-(--site-radius-sm) object-cover', className)} />
  );
};
