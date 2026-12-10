'use client';

import { useEffect, useMemo, useState, type JSX } from 'react';
import { Footer } from '@/components/layout/footer';
import { Navbar } from '@/components/layout/navbar';
import { PublicAnnouncementShellClient } from '@/components/layout/announcement-bar';
import { SiteBackground } from '@/components/layout/site-background';
import { SiteWhatsApp } from '@/components/layout/site-whatsapp';
import { SectionActivityProvider } from '@/components/providers/section-activity';
import { ScrollReveal } from '@/components/providers/scroll-reveal';
import { SiteProvider } from '@/components/providers/site';
import { InstitutionHome } from '@/features/public/landing/components/institution-home';
import { brandThemeCss } from '@/lib/brand';
import { institutionSiteConfig, type InstitutionSiteContext } from '@/lib/site-config';
import { isPreviewMessage, PREVIEW_FOCUS, PREVIEW_READY, PREVIEW_VALUES, type PreviewFocus, type PreviewFocusMessage, type PreviewValuesMessage } from '@/lib/site-preview';
import type { SiteConfig } from '@/lib/types';
import { siteDraftOf } from '../lib/site-draft';
import type { SiteValues } from '../types';

interface SitePreviewCanvasProps {
  // The published site, shown until the panel hands its form
  published: SiteConfig;
  // Facts the form does not carry (kind, levels, uploaded cover); null when lt-edu-api did not answer
  context: InstitutionSiteContext | null;
  institution: string;
  latestNews: { title: string; slug: string } | null;
}

// Keeps clicks inside the preview: menu anchors scroll within the page, every other link stays put (the preview is a
// picture of the home, not a way out of the panel)
const keepInside = (event: MouseEvent): void => {
  const link = (event.target as Element | null)?.closest?.('a');
  if (!link) return;
  event.preventDefault();
  const hash = link.getAttribute('href')?.match(/^\/?#(.+)$/)?.[1];
  if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
};

// Brings the part of the home being edited into view: the top, the first block below the cover, or the footer
const scrollToFocus = (focus: PreviewFocus): void => {
  if (focus === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
  else if (focus === 'bottom') window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
  else document.querySelector('.site-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

// Live preview of an institution's home (/site-preview, inside the panel's iframe). It draws the real public page —
// same layout pieces and InstitutionHome as app/(public) — from the panel's unsaved form, so what dirección sees here is
// what visitors will see once saved
export const SitePreviewCanvas = ({ published, context, institution, latestNews }: SitePreviewCanvasProps): JSX.Element => {
  const [values, setValues] = useState<SiteValues | null>(null);

  useEffect((): (() => void) => {
    // Only the panel of this same site, from the window that holds the iframe, may hand a form
    const onMessage = (event: MessageEvent): void => {
      if (event.origin !== window.location.origin || event.source !== window.parent) return;
      if (isPreviewMessage(event.data, PREVIEW_VALUES)) setValues((event.data as PreviewValuesMessage<SiteValues>).values);
      else if (isPreviewMessage(event.data, PREVIEW_FOCUS)) scrollToFocus((event.data as PreviewFocusMessage).focus);
    };
    window.addEventListener('message', onMessage);
    document.addEventListener('click', keepInside, true);
    if (window.parent !== window) window.parent.postMessage({ type: PREVIEW_READY }, window.location.origin);
    return (): void => {
      window.removeEventListener('message', onMessage);
      document.removeEventListener('click', keepInside, true);
    };
  }, []);

  // The unsaved form through the same builder as the public home; the published site until it arrives
  const site = useMemo((): SiteConfig => (values && context ? institutionSiteConfig(siteDraftOf(values), context) : published), [values, context, published]);
  // Brand colors of the draft, after the root layout's so they win (generated from validated #rrggbb only)
  const brandCss = brandThemeCss(site.brand);

  return (
    <SiteProvider site={site}>
      {brandCss && <style dangerouslySetInnerHTML={{ __html: brandCss }} />}
      <SectionActivityProvider>
        <div data-site-public="" className="isolate flex min-h-screen flex-col bg-background">
          <SiteBackground />
          <ScrollReveal />
          <PublicAnnouncementShellClient institutionSlug={institution} latestNews={latestNews} navbar={<Navbar />}>
            {site.brand ? (
              <InstitutionHome site={site} />
            ) : (
              <p className="mx-auto max-w-md px-6 py-24 text-center text-sm text-muted-foreground">Guarda los datos del sitio web al menos una vez para ver aquí su portada.</p>
            )}
          </PublicAnnouncementShellClient>
          <Footer />
          <SiteWhatsApp />
        </div>
      </SectionActivityProvider>
    </SiteProvider>
  );
};
