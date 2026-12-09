'use client';

import { useEffect, useRef, useState, type JSX, type RefObject } from 'react';
import { Eye, Maximize2, Minimize2, Monitor, Smartphone, Tablet, X } from 'lucide';
import type { IconInput } from 'morphicons/react';
import { MorphIcon } from '@/components/ui/morph-icon';
import { isPreviewMessage, PREVIEW_DEVICES, PREVIEW_READY, PREVIEW_VALUES, SITE_PREVIEW_PATH, type PreviewDevice, type PreviewValuesMessage } from '@/lib/site-preview';
import { cn } from '@/lib/utils';
import type { SiteValues } from '../types';

const deviceIcons: Record<PreviewDevice['key'], IconInput> = { mobile: Smartphone, tablet: Tablet, desktop: Monitor };

// Waits this long after the last keystroke before redrawing the preview, so typing stays smooth
const SEND_DELAY_MS = 150;

interface SiteLivePreviewProps {
  // The form as it is now, saved or not
  values: SiteValues;
  // Institution being edited: the preview reads its published site for what the form does not carry
  slug: string;
}

// Sizes the iframe at the device's real width and height and scales it down to fit the panel, so the page's own
// breakpoints apply exactly as on that device. Measured again whenever the panel opens (the box only exists then)
const useFitScale = (device: PreviewDevice, open: boolean): { box: RefObject<HTMLDivElement | null>; scale: number } => {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect((): (() => void) | undefined => {
    const el = box.current;
    if (!el) return undefined;
    // The box's padding (p-3, 12 px a side) is not room for the page
    const fit = (): void => setScale(Math.min(1, (el.clientWidth - 24) / device.width, (el.clientHeight - 24) / device.height));
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return (): void => observer.disconnect();
  }, [device, open]);
  return { box, scale };
};

// Floating "Ver en vivo" button and its panel: the real public home (/site-preview in an iframe) drawn from the
// unsaved form, as a phone, tablet or desktop. The panel sits beside the form, so every change shows while editing
export const SiteLivePreview = ({ values, slug }: SiteLivePreviewProps): JSX.Element => {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [deviceKey, setDeviceKey] = useState<PreviewDevice['key']>('desktop');
  // Bumped on every "ready" of the iframe (each load), so the form is sent again to a freshly loaded page
  const [readyTick, setReadyTick] = useState(0);
  const frame = useRef<HTMLIFrameElement>(null);
  const device = PREVIEW_DEVICES.find((d) => d.key === deviceKey) ?? PREVIEW_DEVICES[2];
  const { box, scale } = useFitScale(device, open);

  // The preview says when it can take the form (after every load of the iframe)
  useEffect((): (() => void) => {
    const onMessage = (event: MessageEvent): void => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      if (isPreviewMessage(event.data, PREVIEW_READY)) setReadyTick((n) => n + 1);
    };
    window.addEventListener('message', onMessage);
    return (): void => window.removeEventListener('message', onMessage);
  }, []);

  // Hands the current form to the preview, a moment after the last change
  useEffect((): (() => void) | undefined => {
    if (!open || readyTick === 0) return undefined;
    const timer = window.setTimeout((): void => {
      const message: PreviewValuesMessage<SiteValues> = { type: PREVIEW_VALUES, values };
      frame.current?.contentWindow?.postMessage(message, window.location.origin);
    }, SEND_DELAY_MS);
    return (): void => window.clearTimeout(timer);
  }, [open, readyTick, values]);

  const close = (): void => {
    setOpen(false);
    setReadyTick(0);
  };

  if (!open) {
    return (
      <button type="button" className="btn-alt shadow-lg" onClick={(): void => setOpen(true)} aria-haspopup="dialog">
        <MorphIcon icon={Eye} size={16} />
        Ver en vivo
      </button>
    );
  }

  return (
    <section
      role="dialog"
      aria-label="Vista previa en vivo del sitio web"
      // Escape closes it while the focus is on the panel (in the form, Escape keeps its own meaning)
      onKeyDown={(event): void => {
        if (event.key === 'Escape') close();
      }}
      className={cn(
        'fixed z-50 flex flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl',
        // Docked beside the form on wide screens; the whole screen when expanded or on a phone
        expanded ? 'inset-3' : 'inset-3 md:inset-y-3 md:right-3 md:left-auto md:w-[min(46vw,760px)]',
      )}
    >
      <header className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2">
        <p className="mr-auto text-sm font-medium">
          Vista previa en vivo
          <span className="ml-2 text-xs font-normal text-muted-foreground">Sin guardar · solo tú la ves</span>
        </p>
        <div role="radiogroup" aria-label="Dispositivo" className="flex rounded-lg bg-secondary p-0.5">
          {PREVIEW_DEVICES.map((d) => (
            <button
              key={d.key}
              type="button"
              role="radio"
              aria-checked={d.key === deviceKey}
              title={`${d.label} (${d.width} × ${d.height} px)`}
              onClick={(): void => setDeviceKey(d.key)}
              className={cn('inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors', d.key === deviceKey ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground')}
            >
              <MorphIcon icon={deviceIcons[d.key]} size={14} />
              <span className="hidden sm:inline">{d.label}</span>
            </button>
          ))}
        </div>
        <button type="button" className="hidden rounded-md p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground md:inline-flex" onClick={(): void => setExpanded((v) => !v)} aria-label={expanded ? 'Achicar la vista previa' : 'Ampliar la vista previa'}>
          <MorphIcon icon={expanded ? Minimize2 : Maximize2} size={16} />
        </button>
        <button type="button" className="rounded-md p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground" onClick={close} aria-label="Cerrar la vista previa">
          <MorphIcon icon={X} size={16} />
        </button>
      </header>
      <p className="border-b border-border bg-secondary/50 px-3 py-1 text-center text-[11px] text-muted-foreground">
        {device.label} · {device.width} × {device.height} px{scale < 1 ? ` · mostrado al ${Math.round(scale * 100)} %` : ''}
      </p>
      <div ref={box} className="relative min-h-0 flex-1 bg-secondary/40 p-3">
        {/* Wrapper of the scaled size, centered; the iframe keeps the device's real size inside it */}
        <div className="mx-auto overflow-hidden rounded-lg border border-border bg-background shadow-sm" style={{ width: device.width * scale, height: device.height * scale }}>
          <iframe
            ref={frame}
            title="Portada del sitio con los cambios sin guardar"
            src={`${SITE_PREVIEW_PATH}?slug=${encodeURIComponent(slug)}`}
            style={{ width: device.width, height: device.height, transform: `scale(${scale})`, transformOrigin: 'top left' }}
            className="block border-0"
          />
        </div>
      </div>
    </section>
  );
};
