import Link from 'next/link';
import type { JSX } from 'react';
import { LogIn, MessageCircle, Send } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import { cloudinarySized } from '@/lib/brand';
import type { SiteConfig } from '@/lib/types';
import { plainTitle } from '@/lib/site-sections';
import { cn } from '@/lib/utils';
import { Highlighted } from './highlighted';
import { styleOf } from './institution-sections';
import { SiteImage } from './site-image';

// Closing band of an institution's home (its "Llamado final" block): ask for information (form or WhatsApp) or go
// straight to the platform. "gradient" fills it with the style's band and the logo as a watermark; "simple" is a
// quiet card on the page background. Turned off, the home ends with the block before it
export const InstitutionContact = ({ site }: { site: SiteConfig }): JSX.Element | null => {
  const cta = site.brand?.sections.cta;
  if (cta && !cta.enabled) return null;
  const whatsapp = site.whatsapp.number ? `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(site.whatsapp.message)}` : '';
  const band = site.brand?.design.variants.cta !== 'simple';
  const logo = site.brand?.logoUrl ? cloudinarySized(site.brand.logoUrl, 640) : '';
  const title = cta?.title || '¿Quieres estudiar con nosotros?';
  const text = cta?.subtitle || `Escríbenos y te contamos cómo matricularte en ${site.name}${site.office.city ? `, ${site.office.city}` : ''}.`;

  const primary = band ? 'bg-white text-brand-solid hover:bg-white/90' : 'bg-brand-solid text-white hover:bg-brand-solid-hover';
  const secondary = band ? 'border-current/40 hover:bg-white/10' : 'border-border text-foreground hover:bg-secondary';
  // Visual editor of the block (design.sectionStyles.cta); nothing while it follows the style
  const { attrs, style } = styleOf(site, 'cta');
  const image = <SiteImage src={cta?.imageUrl} alt={plainTitle(title)} className="site-section-image mt-6 max-w-md" />;
  const actions = (
    <div className="site-actions flex flex-wrap gap-3">
      {whatsapp ? (
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={cn('inline-flex h-12 items-center gap-2 rounded-full px-7 text-base font-semibold transition-colors', primary)}>
          <MorphIcon icon={MessageCircle} size={18} />
          Escríbenos por WhatsApp
        </a>
      ) : (
        <Link href="/contact" className={cn('inline-flex h-12 items-center gap-2 rounded-full px-7 text-base font-semibold transition-colors', primary)}>
          <MorphIcon icon={Send} size={18} />
          Solicitar información
        </Link>
      )}
      <Link href="/auth/signin" className={cn('inline-flex h-12 items-center gap-2 rounded-full border px-7 text-base font-semibold transition-colors', secondary)}>
        <MorphIcon icon={LogIn} size={18} />
        Ingresar
      </Link>
    </div>
  );

  if (!band) {
    return (
      <section aria-labelledby="landing-contact-title" {...attrs} style={style} className="bg-background">
        <div data-reveal="scale" className="site-container mx-auto max-w-7xl px-6 pb-20 md:px-8 md:pb-28">
          <div className="site-surface flex flex-col gap-8 rounded-(--site-radius) border border-border bg-(--site-card) p-8 shadow-(--site-shadow) md:flex-row md:items-center md:justify-between md:p-12">
            <div className="site-heading max-w-xl">
              {cta?.kicker && (
                <p className="text-sm font-semibold tracking-[0.14em] text-brand uppercase">
                  <Highlighted text={cta.kicker} className="font-bold" />
                </p>
              )}
              <h2 id="landing-contact-title" className="site-cta-title mt-2 text-[clamp(1.75rem,3.2vw,2.5rem)] leading-tight font-semibold tracking-[-0.025em] text-balance text-foreground">
                <Highlighted text={title} />
              </h2>
              <p className="site-subtitle mt-4 whitespace-pre-line text-muted-foreground">
                <Highlighted text={text} variant="brand" />
              </p>
              {image}
            </div>
            {actions}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="landing-contact-title" {...attrs} style={style} className="relative isolate overflow-hidden [background:var(--site-band)] text-(--site-band-fg)">
      {logo && (
        // eslint-disable-next-line @next/next/no-img-element -- external logo, already sized by Cloudinary; decorative watermark
        <img src={logo} alt="" aria-hidden="true" className="pointer-events-none absolute top-1/2 right-[-4rem] -z-1 w-[min(44vw,26rem)] -translate-y-1/2 opacity-10" />
      )}
      <div data-reveal="scale" className="site-container mx-auto flex max-w-7xl flex-col gap-8 px-6 py-16 md:flex-row md:items-center md:justify-between md:px-8 md:py-24">
        <div className="site-heading max-w-xl">
          {/* On the band the marks keep the band's text color, underlined (brand on brand would not read) */}
          {cta?.kicker && (
            <p className="text-sm font-semibold tracking-[0.14em] uppercase opacity-80">
              <Highlighted text={cta.kicker} variant="inverted" />
            </p>
          )}
          <h2 id="landing-contact-title" className="site-title mt-2 text-[clamp(1.9rem,3.6vw,2.9rem)] leading-tight font-semibold tracking-[-0.025em] text-balance">
            <Highlighted text={title} surface="dark" markClassName="underline decoration-current/50 decoration-4 underline-offset-8" />
          </h2>
          <p className="site-subtitle mt-4 whitespace-pre-line opacity-85">
            <Highlighted text={text} variant="inverted" />
          </p>
          {image}
        </div>
        {actions}
      </div>
    </section>
  );
};
