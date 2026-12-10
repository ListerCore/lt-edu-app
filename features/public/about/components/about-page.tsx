import Link from 'next/link';
import type { JSX } from 'react';
import { ArrowRight, Award, ChevronRight, MessageCircle, ShieldCheck } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import { SiteImage } from '@/features/public/landing/components/site-image';
import { aboutKindInfo, escaleHrefOf, type SiteAboutActionTone } from '@/lib/site-about';
import { resolveGoogleMapsEmbedUrl } from '@/lib/site-sections';
import type { SiteConfig } from '@/lib/types';
import type { AboutSectionProps, AboutSubnavProps, SiteAboutPage } from '../types';
import { linkProps, Rich, whatsappHref } from './about-parts';
import { AboutSection } from './about-section';
import { AboutSubnav } from './about-subnav';

// Anchor ids of the visible blocks: the kind's, numbered when a kind repeats
const anchorsOf = (page: SiteAboutPage): string[] => {
  const seen: Record<string, number> = {};
  return page.sections.map((s) => {
    const base = aboutKindInfo(s.kind).anchor;
    seen[base] = (seen[base] ?? 0) + 1;
    return seen[base] > 1 ? `${base}-${seen[base]}` : base;
  });
};

const ACTION_TONES: SiteAboutActionTone[] = ['primary', 'secondary', 'gold'];

// Cover of /about: brand panel (or photo) with badge, kicker, title, subtitle, stat chips, two buttons and the round photos card
const AboutCover = ({ site, page }: { site: SiteConfig; page: SiteAboutPage }): JSX.Element => {
  const secondaryHref = page.secondaryCtaHref || whatsappHref(site);
  return (
    <section aria-labelledby="about-title" className="relative overflow-hidden bg-[linear-gradient(135deg,color-mix(in_oklab,var(--brand-solid)_80%,#0b1226),var(--brand-solid))] text-white">
      {page.imageUrl && (
        <div aria-hidden="true" className="absolute inset-0">
          <SiteImage src={page.imageUrl} alt="" className="aspect-auto size-full rounded-none" />
          <div className="absolute inset-0 bg-linear-to-r from-black/80 via-black/60 to-black/25" />
        </div>
      )}
      <div className="relative mx-auto max-w-6xl px-6 pt-8 pb-16 md:px-8 md:pt-10 md:pb-20">
        <nav aria-label="Ruta">
          <ol className="flex items-center gap-1.5 text-sm text-white/75">
            <li>
              <Link href="/" className="transition-colors hover:text-white">
                Inicio
              </Link>
            </li>
            <li aria-current="page" className="flex items-center gap-1.5 font-medium text-white">
              <MorphIcon icon={ChevronRight} size={14} />
              {page.navLabel || 'Nosotros'}
            </li>
          </ol>
        </nav>
        <div className="mt-8 grid items-center gap-10 lg:grid-cols-[1.35fr_1fr]">
          <div>
            {page.badge && (
              <p className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[11px] font-bold tracking-wider uppercase backdrop-blur-sm">
                <MorphIcon icon={ShieldCheck} size={13} />
                {page.badge}
              </p>
            )}
            {page.kicker && <p className="mt-6 text-sm font-bold tracking-[0.3em] text-white/85 uppercase">{page.kicker}</p>}
            <h1 id="about-title" className="mt-2 max-w-3xl text-[clamp(2.4rem,5.5vw,4rem)] leading-[1.02] font-extrabold tracking-tight text-balance">
              {page.title || `Conoce ${site.name}`}
            </h1>
            {page.subtitle && (
              <p className="mt-4 max-w-2xl text-lg leading-8 text-pretty text-white/80 [&_.about-accent]:text-amber-300">
                <Rich text={page.subtitle} />
              </p>
            )}
            {page.stats.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2">
                {page.stats.map((st, i) => (
                  <li key={i} className="rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-sm backdrop-blur-sm">
                    <strong className="font-bold text-amber-300">{st.value}</strong> {st.title}
                  </li>
                ))}
              </ul>
            )}
            {(page.ctaLabel || page.secondaryCtaLabel) && (
              <div className="mt-8 flex flex-wrap gap-3">
                {page.ctaLabel && page.ctaHref && (
                  <Link href={page.ctaHref} {...linkProps(page.ctaHref)} className="site-btn-primary inline-flex h-12 items-center gap-2 rounded-xl bg-linear-to-b from-amber-300 to-amber-500 px-6 text-sm font-bold text-slate-900 shadow-[0_14px_30px_-12px_rgb(245_158_11/0.7)] transition-transform hover:-translate-y-0.5">
                    {page.ctaLabel}
                    <MorphIcon icon={ArrowRight} size={16} />
                  </Link>
                )}
                {page.secondaryCtaLabel && secondaryHref && (
                  <Link href={secondaryHref} {...linkProps(secondaryHref)} className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/40 px-6 text-sm font-bold text-white transition-colors hover:bg-white/10">
                    {!page.secondaryCtaHref && <MorphIcon icon={MessageCircle} size={16} />}
                    {page.secondaryCtaLabel}
                  </Link>
                )}
              </div>
            )}
          </div>
          {page.peopleImages.length > 0 && (
            <figure className="rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur-md">
              <div className="flex justify-center -space-x-5">
                {page.peopleImages.map((src, i) => (
                  <span key={i} className={`relative overflow-hidden rounded-full border-4 bg-white/20 shadow-lg ${i === 0 ? 'z-10 size-28 border-amber-300 md:size-32' : 'size-22 self-center border-white md:size-26'}`}>
                    <SiteImage src={src} alt="" className="aspect-auto size-full rounded-none" />
                  </span>
                ))}
              </div>
              {page.peopleCaption && (
                <figcaption className="mt-5 flex items-center justify-center gap-1.5 text-center text-xs font-bold tracking-wider text-white/90 uppercase">
                  <MorphIcon icon={Award} size={14} className="text-amber-300" />
                  {page.peopleCaption}
                </figcaption>
              )}
            </figure>
          )}
        </div>
      </div>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-linear-to-r from-amber-400 via-red-500 to-amber-400" />
    </section>
  );
};

// /about ("Nosotros"): cover, the in-page bar and every visible block in the order the platform set
export const AboutPage = ({ site, page }: { site: SiteConfig; page: SiteAboutPage }): JSX.Element => {
  // A gallery without pictures would be a lone heading: it waits until it has one
  const visible = page.sections.filter((s) => s.enabled && (s.kind !== 'gallery' || s.items.some((it) => it.imageUrl)));
  const anchors = anchorsOf({ ...page, sections: visible });
  const mapEmbedUrl = resolveGoogleMapsEmbedUrl({ mapsUrl: site.office.mapsUrl, address: site.office.address, city: site.office.city });
  const links = visible.flatMap((s, i) => (s.kind === 'cta' ? [] : [{ id: anchors[i], label: s.navLabel || aboutKindInfo(s.kind).nav }]));
  // The bar's buttons: the configured ones, or the closing band's and the registry's verification
  const registry = visible.find((s) => s.kind === 'registry');
  const cta = visible.find((s) => s.kind === 'cta');
  const verifyHref = registry ? registry.ctaHref || escaleHrefOf(registry.items) : '';
  const configured = page.subnavActions.filter((a) => a.title && a.href);
  const actions: AboutSubnavProps['actions'] =
    configured.length > 0
      ? configured.map((a) => ({ label: a.title, href: a.href, tone: ACTION_TONES.includes(a.tag as SiteAboutActionTone) ? (a.tag as SiteAboutActionTone) : 'secondary' }))
      : [
          ...(cta?.ctaLabel && cta.ctaHref ? [{ label: cta.ctaLabel, href: cta.ctaHref, tone: 'primary' as const }] : []),
          ...(registry?.ctaLabel && verifyHref ? [{ label: registry.ctaLabel, href: verifyHref, tone: 'secondary' as const }] : []),
        ];
  // Blocks are numbered among the visible ones, the closing band left out; '' tones alternate light and tinted
  const numbers = visible.map((_, i) => visible.slice(0, i + 1).filter((s) => s.kind !== 'cta').length);
  const tones = visible.map((s, i): AboutSectionProps['tone'] => s.tone || (numbers[i] % 2 === 0 ? 'alt' : 'light'));
  return (
    <>
      <AboutCover site={site} page={page} />
      {page.showSubnav && links.length > 1 && <AboutSubnav links={links} actions={actions} />}
      {visible.map((s, i) => (
        <AboutSection key={anchors[i]} section={s} id={anchors[i]} index={numbers[i]} tone={tones[i]} site={site} mapEmbedUrl={mapEmbedUrl} />
      ))}
    </>
  );
};
