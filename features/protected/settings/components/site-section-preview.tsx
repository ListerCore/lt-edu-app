'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties, type JSX, type SyntheticEvent } from 'react';
import { createPortal } from 'react-dom';
import { Monitor, Smartphone, Tablet } from 'lucide';
import type { IconInput } from 'morphicons/react';
import { MorphIcon } from '@/components/ui/morph-icon';
import { InstitutionContact } from '@/features/public/landing/components/institution-contact';
import { InstitutionPlatform } from '@/features/public/landing/components/institution-platform';
import { InstitutionBenefits, InstitutionEnrollment, InstitutionFaq, InstitutionModalities, InstitutionStructure, type BlockProps } from '@/features/public/landing/components/institution-sections';
import { brandThemeCss } from '@/lib/brand';
import { SECTION_BREAKPOINTS, type SiteBreakpoint } from '@/lib/site-section-styles';
import { resolveSectionRadiusVars } from '@/lib/site-sections';
import type { SiteConfig, SiteSectionKey } from '@/lib/types';
import { cn } from '@/lib/utils';

// Live preview of one home block inside Configuración › Sitio web › Secciones › Editor visual. It draws the real
// public block (features/public/landing) in an iframe as wide as the chosen screen, so the page's breakpoints and the
// block's media queries behave exactly as on the site; the frame is scaled down to fit the panel. Styles, theme
// and fonts are copied from this page; the brand colors come from the form, not yet saved

const blocks: Record<Exclude<SiteSectionKey, 'cta'>, (props: BlockProps) => JSX.Element | null> = {
  platform: InstitutionPlatform,
  benefits: InstitutionBenefits,
  modalities: InstitutionModalities,
  structure: InstitutionStructure,
  enrollment: InstitutionEnrollment,
  faq: InstitutionFaq,
};

const breakpointIcons: Record<SiteBreakpoint, IconInput> = { desktop: Monitor, tablet: Tablet, mobile: Smartphone };

// Shown in the frame only: blocks appear at once (no scroll reveal) and links do not navigate away
const FRAME_CSS = `html,body{margin:0;background:var(--background);overflow:hidden}[data-reveal]{opacity:1!important;transform:none!important;transition:none!important}`;

export const ViewportSwitcher = ({ value, onChange, label = 'Vista previa' }: { value: SiteBreakpoint; onChange: (next: SiteBreakpoint) => void; label?: string }): JSX.Element => (
  <div role="radiogroup" aria-label={label} className="inline-flex gap-1 rounded-lg bg-secondary p-1">
    {SECTION_BREAKPOINTS.map(({ key, label: name, width }) => (
      <button
        key={key}
        type="button"
        role="radio"
        aria-checked={value === key}
        title={`${name} (${width} px)`}
        onClick={(): void => onChange(key)}
        onKeyDown={(e): void => {
          const i = SECTION_BREAKPOINTS.findIndex((b) => b.key === value);
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault();
            const next = SECTION_BREAKPOINTS[(i + (e.key === 'ArrowRight' ? 1 : SECTION_BREAKPOINTS.length - 1)) % SECTION_BREAKPOINTS.length];
            onChange(next.key);
          }
        }}
        tabIndex={value === key ? 0 : -1}
        className={cn('inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors', value === key ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground')}
      >
        <MorphIcon icon={breakpointIcons[key]} size={14} />
        {name}
      </button>
    ))}
  </div>
);

// Copies this page's stylesheets, theme class and fonts into the frame (dev and production both load them as
// <link>/<style> in the head)
const prepareFrame = (doc: Document): void => {
  doc.head.replaceChildren();
  for (const node of document.head.querySelectorAll('link[rel="stylesheet"], style')) doc.head.appendChild(doc.importNode(node, true));
  const own = doc.createElement('style');
  own.textContent = FRAME_CSS;
  doc.head.appendChild(own);
  const brand = doc.createElement('style');
  brand.id = 'preview-brand';
  doc.head.appendChild(brand);
  doc.documentElement.className = document.documentElement.className;
  doc.documentElement.style.cssText = document.documentElement.style.cssText;
  doc.body.className = document.body.className;
};

export const SiteSectionPreview = ({ site, k, viewport }: { site: SiteConfig; k: SiteSectionKey; viewport: SiteBreakpoint }): JSX.Element => {
  const width = SECTION_BREAKPOINTS.find((b) => b.key === viewport)?.width ?? 1280;
  const [doc, setDoc] = useState<Document | null>(null);
  const [frameHeight, setFrameHeight] = useState(480);
  const [boxWidth, setBoxWidth] = useState(0);
  const observers = useRef<Array<{ disconnect: () => void }>>([]);

  // The panel width sets the scale (the frame keeps the real screen width)
  const boxRef = useCallback((node: HTMLDivElement | null): (() => void) | undefined => {
    if (!node) return undefined;
    const ro = new ResizeObserver(([entry]) => setBoxWidth(entry.contentRect.width));
    ro.observe(node);
    return (): void => ro.disconnect();
  }, []);

  const onLoad = (e: SyntheticEvent<HTMLIFrameElement>): void => {
    const d = e.currentTarget.contentDocument;
    if (!d) return;
    prepareFrame(d);
    for (const o of observers.current) o.disconnect();
    const ro = new ResizeObserver(() => setFrameHeight(Math.max(160, Math.ceil(d.body.scrollHeight))));
    ro.observe(d.body);
    // Light and dark theme follow the panel
    const mo = new MutationObserver(() => {
      d.documentElement.className = document.documentElement.className;
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    observers.current = [ro, mo];
    d.addEventListener('click', (ev) => {
      if ((ev.target as Element | null)?.closest?.('a')) ev.preventDefault();
    });
    setDoc(d);
  };

  useEffect(() => (): void => {
    for (const o of observers.current) o.disconnect();
  }, []);

  // Brand colors of the form, before saving
  useEffect(() => {
    const el = doc?.getElementById('preview-brand');
    if (el) el.textContent = brandThemeCss(site.brand);
  }, [doc, site.brand]);

  const scale = boxWidth > 0 ? Math.min(1, boxWidth / width) : 1;
  const Block = k === 'cta' ? null : blocks[k];
  const content = site.brand ? (
    <div data-site-public="" data-site-style={site.brand.design.style} style={resolveSectionRadiusVars(site.brand.design.sectionRadius) as CSSProperties | undefined}>
      {Block ? <Block site={site} alt={false} /> : <InstitutionContact site={site} />}
    </div>
  ) : null;

  return (
    <div ref={boxRef} className="w-full overflow-hidden rounded-xl border border-border bg-secondary/40">
      <div style={{ width: width * scale, height: frameHeight * scale }} className="mx-auto overflow-hidden">
        <iframe
          title="Vista previa de la sección"
          srcDoc="<!doctype html><html lang='es'><head></head><body></body></html>"
          onLoad={onLoad}
          scrolling="no"
          style={{ width, height: frameHeight, transform: `scale(${scale})`, transformOrigin: '0 0', border: 0, display: 'block' }}
        />
      </div>
      {doc && content && createPortal(content, doc.body)}
    </div>
  );
};
