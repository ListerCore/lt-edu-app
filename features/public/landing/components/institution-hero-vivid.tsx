import Image from 'next/image';
import Link from 'next/link';
import type { JSX } from 'react';
import { BookOpen, ClipboardCheck, LogIn, Send, TrendingUp } from 'lucide';
import type { IconInput } from 'morphicons/react';
import { MorphIcon } from '@/components/ui/morph-icon';
import { cloudinarySized } from '@/lib/brand';
import { revealDelay } from '@/lib/reveal';
import type { SiteConfig } from '@/lib/types';
import { cn } from '@/lib/utils';
import { HeroVideo } from './hero-video';
import { benefitIcons } from '../data/benefit-icons';
import { Highlighted } from './highlighted';

// Icons of the cards that do not pick their own (the default highlights never do)
const icons: IconInput[] = [BookOpen, ClipboardCheck, TrendingUp];

// Until dirección writes its own highlights (Configuración › Sitio web › Destacados)
const defaultHighlights = [
  { title: 'Aprende', text: 'Clases y material en línea', icon: '' },
  { title: 'Practica', text: 'Tareas con tu docente', icon: '' },
  { title: 'Avanza', text: 'Notas y asistencia al día', icon: '' },
];

// Cover of the vivid style: the photo (or the video over it) fills the screen under a dark wash tinted with the brand,
// in both color schemes, so the white text always reads; the highlights sit at the bottom as glass cards
export const InstitutionHeroVivid = ({ site }: { site: SiteConfig }): JSX.Element => {
  const brand = site.brand;
  const hero = brand?.hero;
  const image = brand?.heroUrl ?? '';
  const logo = brand?.logoUrl ? cloudinarySized(brand.logoUrl, 640) : '';
  const highlights = hero?.highlights.length ? hero.highlights : defaultHighlights;
  return (
    <section data-hero-vivid="" aria-labelledby="hero-title" className="relative isolate -mt-16 flex min-h-svh flex-col overflow-hidden bg-[color-mix(in_oklab,var(--brand-solid)_30%,#05060d)] text-white">
      {image && <Image src={image} alt="" fill priority sizes="100vw" unoptimized className="-z-30 object-cover object-[62%_35%]" />}
      {brand?.heroVideoUrl && <HeroVideo src={brand.heroVideoUrl} />}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,color-mix(in_oklab,var(--brand-solid)_28%,#05060d)_0%,color-mix(in_oklab,var(--brand-solid)_24%,rgb(5_6_13/0.72))_45%,rgb(5_6_13/0.2)_100%)] opacity-90" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-[#05060d]/85 via-transparent via-45% to-[#05060d]/35" />
      {!image && !brand?.heroVideoUrl && logo && (
        // eslint-disable-next-line @next/next/no-img-element -- external logo, already sized by Cloudinary
        <img src={logo} alt="" className="absolute top-1/2 right-[8%] -z-10 hidden w-[min(30vw,24rem)] -translate-y-1/2 drop-shadow-2xl lg:block" />
      )}

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-6 pt-24 pb-8 md:px-8">
        <div className="max-w-3xl">
          <p data-reveal className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold tracking-[0.14em] uppercase backdrop-blur-md">
            <span aria-hidden="true" className="size-2 rounded-full bg-brand-vivid ring-2 ring-white/40" />
            <span className="min-w-0">
              <Highlighted text={hero?.badge || site.tagline} surface="dark" markClassName="text-[color-mix(in_oklab,var(--brand-vivid)_45%,white)]" />
            </span>
          </p>
          <h1 id="hero-title" data-reveal style={revealDelay(60)} className="mt-5 text-[clamp(2.4rem,min(6.4vw,10svh),5rem)] leading-[1.02] font-extrabold tracking-[-0.045em] text-balance drop-shadow-lg">
            <Highlighted text={hero?.title || site.name} surface="dark" markClassName="text-[color-mix(in_oklab,var(--brand-vivid)_45%,white)]" />
          </h1>
          {(hero?.subtitle || site.description) && (
            <p data-reveal style={revealDelay(120)} className="mt-5 max-w-2xl text-lg leading-8 whitespace-pre-line text-pretty text-white/85">
              {/* *Words* marked in the subtitle go bold white on the dark wash, as the split cover marks them */}
              <Highlighted text={hero?.subtitle || site.description} surface="dark" markClassName="font-bold text-white" />
            </p>
          )}
          <div data-reveal style={revealDelay(180)} className="mt-7 flex flex-wrap gap-3">
            <Link href="/auth/signin" className="inline-flex h-13 items-center gap-2 rounded-full bg-white px-7 text-base font-bold text-brand-solid shadow-xl transition-transform motion-safe:hover:-translate-y-0.5">
              <MorphIcon icon={LogIn} size={18} />
              Ingresar a la plataforma
            </Link>
            <Link href="/contact" className="inline-flex h-13 items-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 text-base font-semibold backdrop-blur-md transition-colors hover:bg-white/20">
              <MorphIcon icon={Send} size={18} />
              Solicitar información
            </Link>
          </div>
        </div>
      </div>

      {/* A site keeps up to four highlights: four go two by two, then in one row on wide screens */}
      <ul data-reveal style={revealDelay(260)} className={cn('mx-auto grid w-full max-w-7xl gap-3 px-6 pb-8 md:px-8', highlights.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3')}>
        {highlights.map(({ title, text, icon }, i): JSX.Element => (
          <li key={`${title}-${i}`} className="flex items-center gap-4 rounded-2xl border border-white/15 bg-black/30 p-4 backdrop-blur-xl">
            <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-xl [background:var(--site-fill)]">
              <MorphIcon icon={benefitIcons[icon] ?? icons[i % icons.length]} size={20} />
            </span>
            <span>
              <span className="block font-bold">
                <Highlighted text={title} surface="dark" markClassName="text-[color-mix(in_oklab,var(--brand-vivid)_45%,white)]" />
              </span>
              {text && (
                <span className="block text-sm text-white/75">
                  <Highlighted text={text} surface="dark" markClassName="font-bold text-white" />
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};
