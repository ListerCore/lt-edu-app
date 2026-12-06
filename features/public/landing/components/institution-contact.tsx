import Link from 'next/link';
import type { JSX } from 'react';
import { LogIn, MessageCircle, Send } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import type { SiteConfig } from '@/lib/types';

// Closing band of an institution's home (its "Llamado final" block): ask for information (form or WhatsApp) or go
// straight to the platform. Turned off, the home ends with the block before it
export const InstitutionContact = ({ site }: { site: SiteConfig }): JSX.Element | null => {
  const cta = site.brand?.sections.cta;
  if (cta && !cta.enabled) return null;
  const whatsapp = site.whatsapp.number ? `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(site.whatsapp.message)}` : '';
  return (
    <section aria-labelledby="landing-contact-title" className="bg-brand-solid text-white">
      <div data-reveal="scale" className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-16 md:flex-row md:items-center md:justify-between md:px-8 md:py-20">
        <div className="max-w-xl">
          <h2 id="landing-contact-title" className="text-[clamp(1.75rem,3.2vw,2.5rem)] leading-tight font-semibold tracking-[-0.025em] text-balance">
            {cta?.title || '¿Quieres estudiar con nosotros?'}
          </h2>
          <p className="mt-4 text-white/85">
            {cta?.subtitle || (
              <>
                Escríbenos y te contamos cómo matricularte en {site.name}
                {site.office.city ? `, ${site.office.city}` : ''}.
              </>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {whatsapp ? (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-base font-semibold text-brand-solid transition-colors hover:bg-white/90">
              <MorphIcon icon={MessageCircle} size={18} />
              Escríbenos por WhatsApp
            </a>
          ) : (
            <Link href="/contact" className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-base font-semibold text-brand-solid transition-colors hover:bg-white/90">
              <MorphIcon icon={Send} size={18} />
              Solicitar información
            </Link>
          )}
          <Link href="/auth/signin" className="inline-flex h-12 items-center gap-2 rounded-full border border-white/40 px-7 text-base font-semibold text-white transition-colors hover:bg-white/10">
            <MorphIcon icon={LogIn} size={18} />
            Ingresar
          </Link>
        </div>
      </div>
    </section>
  );
};
