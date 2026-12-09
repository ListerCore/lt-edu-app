import Link from 'next/link';
import type { CSSProperties, JSX, ReactNode } from 'react';
import { Building2, Check, ChevronDown, Laptop, MessageCircle, Send, Star, Users } from 'lucide';
import type { IconInput } from 'morphicons/react';
import { MorphIcon } from '@/components/ui/morph-icon';
import { revealDelay } from '@/lib/reveal';
import { sectionStyleProps } from '@/lib/site-section-styles';
import { ATTENTION_MODES, attentionModeLabel, plainTitle, structureLabel } from '@/lib/site-sections';
import type { AttentionMode, SiteConfig, SiteSectionContent, SiteSectionKey } from '@/lib/types';
import { cn } from '@/lib/utils';
import { benefitIcons } from '../data/benefit-icons';
import { Highlighted } from './highlighted';
import { InstitutionAcademicArchitecture } from './institution-academic-architecture';
import { SiteImage } from './site-image';

// Blocks of an institution's home below its cover (Configuración › Sitio web). Each one hides itself when it is off or
// has nothing to show, and draws the layout the platform picked for it (design.variants). Corners, shadows and fills
// come from the site style variables (app/globals.css, [data-site-style]). The ids are the targets of the menu links.
// The site-* classes are the hooks of each block's visual editor (design.sectionStyles): container, heading, grid,
// entry (a card with its icon or image), item (any other text entry), icon, image and actions

export interface BlockProps {
  site: SiteConfig;
  // Tinted background, so consecutive blocks alternate
  alt: boolean;
}

const modeIcons: Record<AttentionMode, IconInput> = { in_person: Building2, blended: Users, distance: Laptop };

export const card = 'site-card rounded-(--site-radius) border border-(--site-card-border) bg-(--site-card) shadow-(--site-shadow) transition-transform duration-300 motion-safe:hover:-translate-y-1';

// Icon on the style's tile (brand gradient, solid color or a soft wash)
const Tile = ({ icon, size = 20, className }: { icon: IconInput; size?: number; className?: string }): JSX.Element => (
  <span aria-hidden="true" className={cn('site-icon flex size-12 shrink-0 items-center justify-center rounded-(--site-radius-sm) [background:var(--site-tile)] text-(--site-tile-fg)', className)}>
    <MorphIcon icon={icon} size={size} />
  </span>
);

export const Heading = ({ id, block, align = 'left' }: { id: string; block: SiteSectionContent; align?: 'left' | 'center' }): JSX.Element => (
  <div className={cn('site-heading max-w-2xl', align === 'center' && 'mx-auto text-center')}>
    {block.kicker && (
      <p data-reveal className="site-kicker text-sm font-semibold tracking-[0.14em] text-brand uppercase">
        <Highlighted text={block.kicker} className="font-bold" />
      </p>
    )}
    <h2 id={id} data-reveal style={revealDelay(40)} className="site-title mt-3 text-[clamp(1.9rem,3.6vw,2.9rem)] leading-tight font-semibold tracking-[-0.03em] text-balance text-foreground">
      <Highlighted text={block.title} />
    </h2>
    {block.subtitle && (
      <p data-reveal style={revealDelay(90)} className="site-subtitle mt-4 text-lg leading-8 text-muted-foreground">
        <Highlighted text={block.subtitle} variant="brand" />
      </p>
    )}
    <SiteImage src={block.imageUrl} alt={plainTitle(block.title)} className="site-section-image mt-8" />
  </div>
);

// A card's optional image (its alt is the card title)
export const CardImage = ({ src, alt }: { src: string | undefined; alt: string }): JSX.Element => <SiteImage src={src} alt={alt} className="site-card-image mb-5" />;

// The block's visual editor (design.sectionStyles[k]): attributes and variables only when the platform restyled it
export const styleOf = (site: SiteConfig, k: SiteSectionKey): { attrs: Record<string, string>; style: CSSProperties | undefined } => {
  const p = sectionStyleProps(site.brand?.design.sectionStyles?.[k]);
  return { attrs: p?.attrs ?? {}, style: p?.style as CSSProperties | undefined };
};

export const Section = ({ id, alt, site, k, children }: { id: string; alt: boolean; site: SiteConfig; k: SiteSectionKey; children: ReactNode }): JSX.Element => {
  const { attrs, style } = styleOf(site, k);
  return (
    <section id={id} aria-labelledby={`${id}-title`} {...attrs} style={style} className={cn('site-section scroll-mt-16', alt ? 'bg-(--site-alt)' : 'bg-background')}>
      <div className="site-container mx-auto max-w-7xl px-6 py-20 md:px-8 md:py-28">{children}</div>
    </section>
  );
};

export const shown = (s: SiteSectionContent | undefined): s is SiteSectionContent => Boolean(s?.enabled && s.title.trim());

// Rows the large first card spans in the mosaic: the rest go two per row beside it
const mosaicRows: Record<number, string> = { 1: 'lg:row-span-1', 2: 'lg:row-span-2', 3: 'lg:row-span-3' };

export const InstitutionBenefits = ({ site, alt }: BlockProps): JSX.Element | null => {
  const s = site.brand?.sections.benefits;
  if (!shown(s) || s.items.length === 0) return null;
  const mosaic = site.brand?.design.variants.benefits === 'mosaic' && s.items.length > 2;
  const [first, ...rest] = s.items;
  return (
    <Section id="beneficios" alt={alt} site={site} k="benefits">
      <Heading id="beneficios-title" block={s} />
      {mosaic ? (
        <ul className="site-grid mt-12 grid gap-(--site-gap) md:grid-cols-2 lg:grid-cols-3">
          <li data-reveal style={revealDelay(120)} className={cn('site-entry flex flex-col justify-end rounded-(--site-radius) p-8 [background:var(--site-feature)] text-(--site-feature-fg) shadow-(--site-shadow) md:col-span-2 lg:col-span-1', mosaicRows[Math.ceil(rest.length / 2)])}>
            <CardImage src={first.imageUrl} alt={plainTitle(first.title)} />
            <span aria-hidden="true" className="site-feature-icon flex size-14 items-center justify-center rounded-(--site-radius-sm) bg-white/15">
              <MorphIcon icon={benefitIcons[first.key] ?? Star} size={26} />
            </span>
            {/* The featured card sits on the brand fill: its marks keep the card's own color, underlined */}
            <h3 className="mt-10 text-2xl font-semibold tracking-tight">
              <Highlighted text={first.title} variant="inverted" />
            </h3>
            {first.text && (
              <p className="mt-3 text-base leading-7 whitespace-pre-line opacity-85">
                <Highlighted text={first.text} variant="inverted" />
              </p>
            )}
          </li>
          {rest.map(({ key, title, text, imageUrl }, i): JSX.Element => (
            <li key={`${title}-${i}`} data-reveal style={revealDelay(180 + i * 60)} className={cn(card, 'site-entry p-6', rest.length % 2 === 1 && i === rest.length - 1 && 'lg:col-span-2')}>
              <CardImage src={imageUrl} alt={plainTitle(title)} />
              <Tile icon={benefitIcons[key] ?? Star} />
              <h3 className="mt-5 text-lg font-semibold text-foreground">
                <Highlighted text={title} variant="brand" />
              </h3>
              {text && (
                <p className="mt-2 text-sm leading-6 whitespace-pre-line text-muted-foreground">
                  <Highlighted text={text} variant="brand" />
                </p>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <ul className="site-grid mt-12 grid gap-(--site-gap) sm:grid-cols-2 lg:grid-cols-4">
          {s.items.map(({ key, title, text, imageUrl }, i): JSX.Element => (
            <li key={`${title}-${i}`} data-reveal style={revealDelay(120 + i * 60)} className={cn(card, 'site-entry p-6')}>
              <CardImage src={imageUrl} alt={plainTitle(title)} />
              <Tile icon={benefitIcons[key] ?? Star} />
              <h3 className="mt-5 text-lg font-semibold text-foreground">
                <Highlighted text={title} variant="brand" />
              </h3>
              {text && (
                <p className="mt-2 text-sm leading-6 whitespace-pre-line text-muted-foreground">
                  <Highlighted text={text} variant="brand" />
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
};

// The forms of attention come from the academic profile; each one takes its description from the block
export const InstitutionModalities = ({ site, alt }: BlockProps): JSX.Element | null => {
  const s = site.brand?.sections.modalities;
  const modes = ATTENTION_MODES.filter((m) => site.brand?.attentionModes.includes(m));
  if (!shown(s) || modes.length === 0) return null;
  const entries = modes.map((mode) => {
    const entry = s.items.find(({ key }) => key === mode);
    return { mode, title: entry?.title || attentionModeLabel[mode], text: entry?.text ?? '', imageUrl: entry?.imageUrl };
  });
  return (
    <Section id="modalidades" alt={alt} site={site} k="modalities">
      <Heading id="modalidades-title" block={s} />
      {site.brand?.design.variants.modalities === 'list' ? (
        <ul className="mt-12 max-w-4xl divide-y divide-border border-y border-border">
          {entries.map(({ mode, title, text, imageUrl }, i): JSX.Element => (
            <li key={mode} data-reveal style={revealDelay(120 + i * 60)} className="site-entry flex items-start gap-5 py-6">
              <SiteImage src={imageUrl} alt={plainTitle(title)} className="site-card-image w-28 shrink-0" />
              <Tile icon={modeIcons[mode]} />
              <div className="site-item">
                <h3 className="text-lg font-semibold text-foreground">
                  <Highlighted text={title} variant="brand" />
                </h3>
                {text && (
                  <p className="mt-1 text-base leading-7 whitespace-pre-line text-muted-foreground">
                    <Highlighted text={text} variant="brand" />
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <ul className={cn('site-grid mt-12 grid gap-(--site-gap)', modes.length === 1 ? 'max-w-md' : modes.length === 2 ? 'sm:grid-cols-2 lg:max-w-4xl' : 'md:grid-cols-3')}>
          {entries.map(({ mode, title, text, imageUrl }, i): JSX.Element => (
            <li key={mode} data-reveal style={revealDelay(120 + i * 60)} className={cn(card, 'overflow-hidden')}>
              <div aria-hidden="true" className="h-1.5 [background:var(--site-feature)]" />
              <div className="site-entry p-7">
                <CardImage src={imageUrl} alt={plainTitle(title)} />
                <Tile icon={modeIcons[mode]} size={22} className="size-14" />
                <h3 className="mt-6 text-xl font-semibold text-foreground">
                  <Highlighted text={title} variant="brand" />
                </h3>
                {text && (
                  <p className="mt-2 text-sm leading-6 whitespace-pre-line text-muted-foreground">
                    <Highlighted text={text} variant="brand" />
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
};

const GradeChips = ({ name, grades }: { name: string; grades: string[] }): JSX.Element | null =>
  grades.length > 0 ? (
    <ul className="mt-4 flex flex-wrap gap-2" aria-label={`Grados de ${plainTitle(name)}`}>
      {grades.map((g) => (
        <li key={g} className="rounded-full border border-border bg-background px-3 py-1 text-sm text-foreground">
          {g}
        </li>
      ))}
    </ul>
  ) : null;

// Levels and grades straight from the academic structure (or hierarchical architecture diagram)
export const InstitutionStructure = ({ site, alt }: BlockProps): JSX.Element | null => {
  const s = site.brand?.sections.structure;
  const levels = site.brand?.levels ?? [];
  const variant = site.brand?.design.variants.structure;
  const isArchitecture = variant === 'architecture';
  if (!s?.enabled || (levels.length === 0 && !(isArchitecture && s.items.length > 0))) return null;
  const block = { ...s, title: s.title || structureLabel[site.institutionType].title };
  return (
    <Section id="estructura" alt={alt} site={site} k="structure">
      <Heading id="estructura-title" block={block} />
      {isArchitecture ? (
        <InstitutionAcademicArchitecture site={site} />
      ) : variant === 'cards' ? (
        <ol className="site-grid mt-12 grid gap-(--site-gap) md:grid-cols-2 lg:grid-cols-3">
          {levels.map(({ name, description, grades }, i): JSX.Element => (
            <li key={name} data-reveal style={revealDelay(120 + i * 60)} className={cn(card, 'site-item flex flex-col p-6')}>
              <span className="text-sm font-semibold text-brand tabular-nums">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-2 text-xl font-semibold text-foreground">
                <Highlighted text={name} variant="brand" />
              </h3>
              {description && (
                <p className="mt-2 text-sm leading-6 whitespace-pre-line text-muted-foreground">
                  <Highlighted text={description} variant="brand" />
                </p>
              )}
              <GradeChips name={name} grades={grades} />
            </li>
          ))}
        </ol>
      ) : (
        // Timeline: a line joins the levels, left to right on wide screens and top to bottom on phones
        <div className="relative mt-14">
          <span aria-hidden="true" className="site-connector absolute top-0 bottom-0 left-5 w-0.5 [background:var(--site-feature)] opacity-40 lg:hidden" />
          <ol className="site-grid grid gap-10 lg:grid-cols-(--cols) lg:gap-8" style={{ '--cols': `repeat(${Math.min(levels.length, 4)}, minmax(0, 1fr))` } as CSSProperties}>
            {levels.map(({ name, description, grades }, i): JSX.Element => (
              <li key={name} data-reveal style={revealDelay(120 + i * 80)} className="site-item relative pl-16 lg:pl-0">
                {i < levels.length - 1 && <span aria-hidden="true" className="site-connector absolute top-5 left-12 hidden h-0.5 w-[calc(100%-1rem)] [background:var(--site-feature)] opacity-40 lg:block" />}
                <span aria-hidden="true" className="absolute top-0 left-0 flex size-10 items-center justify-center rounded-full [background:var(--site-tile)] text-sm font-semibold text-(--site-tile-fg) tabular-nums lg:relative">
                  {i + 1}
                </span>
                <h3 className="text-xl font-semibold text-foreground lg:mt-5">
                  <Highlighted text={name} variant="brand" />
                </h3>
                {description && (
                  <p className="mt-2 text-sm leading-6 whitespace-pre-line text-muted-foreground">
                    <Highlighted text={description} variant="brand" />
                  </p>
                )}
                <GradeChips name={name} grades={grades} />
              </li>
            ))}
          </ol>
        </div>
      )}
    </Section>
  );
};

const whatsappHref = (site: SiteConfig): string => (site.whatsapp.number ? `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(site.whatsapp.message)}` : '');

// WhatsApp when the site has a number, otherwise the contact page
const AskButton = ({ site, label }: { site: SiteConfig; label: string }): JSX.Element => {
  const whatsapp = whatsappHref(site);
  return whatsapp ? (
    <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-brand h-12 px-6 text-base">
      <MorphIcon icon={MessageCircle} size={18} />
      {label}
    </a>
  ) : (
    <Link href="/contact" className="btn-brand h-12 px-6 text-base">
      <MorphIcon icon={Send} size={18} />
      {label}
    </Link>
  );
};

const Requirements = ({ items, className }: { items: string[]; className?: string }): JSX.Element => (
  <div data-reveal style={revealDelay(120)} className={cn(card, 'p-6 md:p-8 motion-safe:hover:translate-y-0', className)}>
    <h3 className="text-lg font-semibold text-foreground">Requisitos</h3>
    <ul className="mt-5 space-y-3">
      {items.map((title, i): JSX.Element => (
        <li key={`${title}-${i}`} className="flex gap-3 text-sm leading-6 text-foreground">
          <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand" aria-hidden="true">
            <MorphIcon icon={Check} size={12} />
          </span>
          <span className="min-w-0">
            <Highlighted text={title} variant="brand" />
          </span>
        </li>
      ))}
    </ul>
  </div>
);

export const InstitutionEnrollment = ({ site, alt }: BlockProps): JSX.Element | null => {
  const s = site.brand?.sections.enrollment;
  if (!shown(s)) return null;
  const requirements = s.items.filter(({ key }) => key === 'requirement').map(({ title }) => title);
  const steps = s.items.filter(({ key }) => key === 'step');
  if (requirements.length === 0 && steps.length === 0) return null;
  const cards = site.brand?.design.variants.enrollment === 'cards';
  return (
    <Section id="matricula" alt={alt} site={site} k="enrollment">
      <Heading id="matricula-title" block={s} />
      {cards ? (
        <>
          {steps.length > 0 && (
            <ol className="site-grid mt-12 grid gap-(--site-gap) sm:grid-cols-2 lg:grid-cols-(--cols)" style={{ '--cols': `repeat(${Math.min(steps.length, 4)}, minmax(0, 1fr))` } as CSSProperties}>
              {steps.map(({ title, text, imageUrl }, i): JSX.Element => (
                <li key={`${title}-${i}`} data-reveal style={revealDelay(120 + i * 60)} className={cn(card, 'site-entry relative overflow-hidden p-6')}>
                  <CardImage src={imageUrl} alt={plainTitle(title)} />
                  <span aria-hidden="true" className="text-gradient absolute -top-3 right-3 text-7xl font-bold opacity-25">
                    {i + 1}
                  </span>
                  <span className="text-sm font-semibold text-brand">Paso {i + 1}</span>
                  <h3 className="mt-2 text-lg font-semibold text-foreground">
                    <Highlighted text={title} variant="brand" />
                  </h3>
                  {text && (
                    <p className="mt-2 text-sm leading-6 whitespace-pre-line text-muted-foreground">
                      <Highlighted text={text} variant="brand" />
                    </p>
                  )}
                </li>
              ))}
            </ol>
          )}
          {requirements.length > 0 && <Requirements items={requirements} className="mt-(--site-gap)" />}
        </>
      ) : (
        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-16">
          {requirements.length > 0 && (
            <div>
              <Requirements items={requirements} className="lg:sticky lg:top-24" />
            </div>
          )}
          {steps.length > 0 && (
            // Steps joined by a line: the path from the first message to the platform
            <ol data-reveal style={revealDelay(180)} className="relative space-y-8">
              <span aria-hidden="true" className="site-connector absolute top-2 bottom-2 left-5 w-0.5 [background:var(--site-feature)] opacity-40" />
              {steps.map(({ title, text, imageUrl }, i): JSX.Element => (
                <li key={`${title}-${i}`} className="relative flex gap-5">
                  <span className="relative flex size-10 shrink-0 items-center justify-center rounded-full [background:var(--site-tile)] text-sm font-semibold text-(--site-tile-fg) tabular-nums ring-4 ring-background" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div className="site-item min-w-0 flex-1 pt-1.5">
                    <SiteImage src={imageUrl} alt={plainTitle(title)} className="site-card-image mb-4 max-w-md" />
                    <h3 className="text-lg font-semibold text-foreground">
                      <Highlighted text={title} variant="brand" />
                    </h3>
                    {text && (
                      <p className="mt-1 text-sm leading-6 whitespace-pre-line text-muted-foreground">
                        <Highlighted text={text} variant="brand" />
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
      <div data-reveal style={revealDelay(240)} className="site-actions mt-12 flex flex-wrap gap-3">
        <AskButton site={site} label="Quiero matricularme" />
      </div>
    </Section>
  );
};

// Native <details>: works without JavaScript and keeps every answer in the page for search engines
const Questions = ({ items, className }: { items: SiteSectionContent['items']; className?: string }): JSX.Element => (
  <div data-reveal style={revealDelay(120)} className={cn('site-surface divide-y divide-border overflow-hidden rounded-(--site-radius) border border-(--site-card-border) bg-(--site-card)', className)}>
    {items.map(({ title, text }, i): JSX.Element => (
      <details key={`${title}-${i}`} className="site-item group px-5 md:px-6">
        <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-5 font-semibold text-foreground [&::-webkit-details-marker]:hidden">
          <span className="min-w-0">
            <Highlighted text={title} variant="brand" />
          </span>
          <span className="mt-0.5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true">
            <MorphIcon icon={ChevronDown} size={18} />
          </span>
        </summary>
        <p className="pb-5 text-sm leading-7 whitespace-pre-line text-muted-foreground">
          <Highlighted text={text} variant="brand" />
        </p>
      </details>
    ))}
  </div>
);

export const InstitutionFaq = ({ site, alt }: BlockProps): JSX.Element | null => {
  const s = site.brand?.sections.faq;
  if (!shown(s) || s.items.length === 0) return null;
  return (
    <Section id="preguntas" alt={alt} site={site} k="faq">
      {site.brand?.design.variants.faq === 'simple' ? (
        <>
          <Heading id="preguntas-title" block={s} align="center" />
          <Questions items={s.items} className="mx-auto mt-10 max-w-3xl" />
        </>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <Heading id="preguntas-title" block={s} />
            <div data-reveal style={revealDelay(150)} className="site-actions mt-8">
              <AskButton site={site} label="Escríbenos tu duda" />
            </div>
          </div>
          <Questions items={s.items} />
        </div>
      )}
    </Section>
  );
};
