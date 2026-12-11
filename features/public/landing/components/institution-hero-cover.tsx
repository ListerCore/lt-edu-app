import Image from 'next/image';
import Link from 'next/link';
import type { JSX } from 'react';
import { LogIn, Send } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import { cloudinarySized } from '@/lib/brand';
import { revealDelay } from '@/lib/reveal';
import type { SiteConfig } from '@/lib/types';
import { Highlighted } from './highlighted';

// Full-screen cover of an institution's own home (design.variants.hero = cover, the default), from Configuración › Sitio
// web: its cover image (or its colors and logo until it uploads one) with the same theme-colored wash as the platform's
// hero, so the text reads in both schemes. Every text has a sensible default, so a site with only a name and a logo
// still looks finished
export const InstitutionHeroCover = ({ site }: { site: SiteConfig }): JSX.Element => {
  const hero = site.brand?.hero;
  // Uploaded cover, relayed from lt-edu-api's storage (already compressed on upload)
  const image = site.brand?.heroUrl ?? '';
  const logo = site.brand?.logoUrl ? cloudinarySized(site.brand.logoUrl, 640) : '';
  // A site keeps up to four highlights; this layout was drawn for three (the split cover shows all of them)
  const highlights = (hero?.highlights ?? []).slice(0, 3);
  return (
    <section data-hero-cover="" aria-labelledby="hero-title" className="relative isolate -mt-16 flex min-h-svh flex-col overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 -z-1">
        {image ? (
          <Image src={image} alt="" fill priority sizes="100vw" unoptimized className="object-cover object-[62%_35%]" />
        ) : (
          // No cover yet: the brand colors with the logo large on the right (never the platform's campus photo, which
          // carries the platform's own sign)
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_40%,var(--brand-soft),transparent_60%)]" />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-background/90 from-5% via-background/40 via-45% to-transparent to-75%" />
        <div className="absolute inset-0 bg-linear-to-r from-background/70 via-background/25 via-40% to-transparent to-65%" />
        {!image && logo && (
          // eslint-disable-next-line @next/next/no-img-element -- external logo, already sized by Cloudinary
          <img src={logo} alt="" className="absolute top-1/2 right-[8%] hidden w-[min(30vw,22rem)] -translate-y-1/2 drop-shadow-2xl lg:block" />
        )}
      </div>

      <div className="mx-auto flex w-full max-w-[84rem] flex-1 flex-col justify-end px-6 pt-[45svh] pb-12 md:px-8 lg:pt-28 lg:pb-16">
        <div className="max-w-2xl min-w-0">
          <p data-reveal className="inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-background/70 px-3 py-1 text-sm font-medium [overflow-wrap:anywhere] text-foreground backdrop-blur-sm">
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-brand" />
            <span className="min-w-0">
              <Highlighted text={hero?.badge || site.tagline} variant="brand" />
            </span>
          </p>
          <h1 id="hero-title" data-reveal style={revealDelay(60)} className="mt-5 max-w-xl text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-balance [overflow-wrap:anywhere] text-(--site-hero-text,var(--brand))">
            <Highlighted text={hero?.title || site.name} />
          </h1>
          {(hero?.subtitle || site.description) && (
            <p data-reveal style={revealDelay(120)} className="mt-5 max-w-xl text-base leading-7 font-medium whitespace-pre-line [overflow-wrap:anywhere] text-(--site-hero-text,var(--foreground)) md:text-lg">
              {/* *Words* marked in the subtitle take the brand color, as in the split cover */}
              <Highlighted text={hero?.subtitle || site.description} markClassName="font-bold text-(--site-hero-text,var(--brand))" />
            </p>
          )}
          <div data-reveal style={revealDelay(180)} className="mt-8 flex flex-wrap gap-3">
            <Link href="/auth/signin" className="btn-brand h-12 px-6 text-base">
              <MorphIcon icon={LogIn} size={18} />
              Ingresar a la plataforma
            </Link>
            <Link href="/contact" className="btn-alt h-12 px-6 text-base backdrop-blur-sm">
              <MorphIcon icon={Send} size={18} />
              Solicitar información
            </Link>
          </div>
        </div>
      </div>

      {highlights.length > 0 && (
        <div className="mx-auto w-full max-w-[84rem] px-6 pb-10 md:px-8">
          <dl data-reveal style={revealDelay(300)} className="grid max-w-3xl grid-cols-1 gap-4 border-t border-foreground/20 pt-6 sm:grid-cols-3 sm:gap-8">
            {highlights.map(({ title, text }): JSX.Element => (
              <div key={title} className="flex flex-col-reverse">
                <dt className="mt-1 text-sm text-foreground/75">
                  <Highlighted text={text} variant="brand" />
                </dt>
                <dd className="text-xl font-semibold tracking-tight text-foreground">
                  <Highlighted text={title} variant="brand" />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
};
