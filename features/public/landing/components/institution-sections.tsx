import Link from 'next/link';
import type { JSX, ReactNode } from 'react';
import { Award, BookOpen, Building2, CalendarDays, Check, ChevronDown, Clock, GraduationCap, Heart, Laptop, MapPin, MessageCircle, Send, ShieldCheck, Smartphone, Star, Users, Video } from 'lucide';
import type { IconInput } from 'morphicons/react';
import { MorphIcon } from '@/components/ui/morph-icon';
import { revealDelay } from '@/lib/reveal';
import { ATTENTION_MODES, attentionModeLabel, structureLabel, type AttentionMode, type SiteSectionContent } from '@/lib/site-sections';
import type { SiteConfig } from '@/lib/types';

// Blocks of an institution's home below its cover (Configuración › Sitio web › Secciones de la portada). Each one
// hides itself when it is off or has nothing to show; the ids are the targets of the menu links (lib/site-server.ts)

const benefitIcons: Record<string, IconInput> = {
  award: Award,
  graduation: GraduationCap,
  clock: Clock,
  calendar: CalendarDays,
  smartphone: Smartphone,
  video: Video,
  users: Users,
  book: BookOpen,
  shield: ShieldCheck,
  map: MapPin,
  heart: Heart,
  star: Star,
};

const modeIcons: Record<AttentionMode, IconInput> = { in_person: Building2, blended: Users, distance: Laptop };

const Heading = ({ id, title, subtitle }: { id: string; title: string; subtitle: string }): JSX.Element => (
  <div className="max-w-2xl">
    <h2 id={id} data-reveal className="text-[clamp(1.9rem,3.6vw,2.75rem)] leading-tight font-semibold tracking-[-0.03em] text-balance text-foreground">
      {title}
    </h2>
    {subtitle && (
      <p data-reveal style={revealDelay(90)} className="mt-4 text-lg leading-8 text-muted-foreground">
        {subtitle}
      </p>
    )}
  </div>
);

const Block = ({ id, title, subtitle, surface, children }: { id: string; title: string; subtitle: string; surface?: boolean; children: ReactNode }): JSX.Element => (
  <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-16 border-t border-border ${surface ? 'bg-surface' : 'bg-background'}`}>
    <div className="mx-auto max-w-7xl px-6 py-20 md:px-8 md:py-28">
      <Heading id={`${id}-title`} title={title} subtitle={subtitle} />
      {children}
    </div>
  </section>
);

const shown = (s: SiteSectionContent): boolean => s.enabled && Boolean(s.title.trim());

export const InstitutionBenefits = ({ site }: { site: SiteConfig }): JSX.Element | null => {
  const s = site.brand?.sections.benefits;
  if (!s || !shown(s) || s.items.length === 0) return null;
  return (
    <Block id="beneficios" title={s.title} subtitle={s.subtitle}>
      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {s.items.map(({ key, title, text }, i): JSX.Element => (
          <li key={`${title}-${i}`} data-reveal style={revealDelay(120 + i * 60)} className="rounded-2xl border border-border bg-surface p-6">
            <span className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand" aria-hidden="true">
              <MorphIcon icon={benefitIcons[key] ?? Star} size={20} />
            </span>
            <h3 className="mt-5 text-lg font-semibold text-foreground">{title}</h3>
            {text && <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>}
          </li>
        ))}
      </ul>
    </Block>
  );
};

// The forms of attention come from the academic profile; each card takes its description from the block
export const InstitutionModalities = ({ site }: { site: SiteConfig }): JSX.Element | null => {
  const s = site.brand?.sections.modalities;
  const modes = ATTENTION_MODES.filter((m) => site.brand?.attentionModes.includes(m));
  if (!s || !shown(s) || modes.length === 0) return null;
  return (
    <Block id="modalidades" title={s.title} subtitle={s.subtitle} surface>
      <ul className={`mt-12 grid gap-4 ${modes.length === 1 ? 'max-w-md' : modes.length === 2 ? 'sm:grid-cols-2 lg:max-w-4xl' : 'md:grid-cols-3'}`}>
        {modes.map((mode, i): JSX.Element => {
          const entry = s.items.find(({ key }) => key === mode);
          return (
            <li key={mode} data-reveal style={revealDelay(120 + i * 60)} className="rounded-2xl border border-border bg-background p-6">
              <span className="flex size-11 items-center justify-center rounded-xl bg-brand-solid text-white" aria-hidden="true">
                <MorphIcon icon={modeIcons[mode]} size={20} />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-foreground">{entry?.title || attentionModeLabel[mode]}</h3>
              {entry?.text && <p className="mt-2 text-sm leading-6 text-muted-foreground">{entry.text}</p>}
            </li>
          );
        })}
      </ul>
    </Block>
  );
};

// Levels and grades straight from the academic structure
export const InstitutionStructure = ({ site }: { site: SiteConfig }): JSX.Element | null => {
  const s = site.brand?.sections.structure;
  const levels = site.brand?.levels ?? [];
  if (!s || !s.enabled || levels.length === 0) return null;
  return (
    <Block id="estructura" title={s.title || structureLabel[site.institutionType].title} subtitle={s.subtitle}>
      <ol className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {levels.map(({ name, description, grades }, i): JSX.Element => (
          <li key={name} data-reveal style={revealDelay(120 + i * 60)} className="flex flex-col rounded-2xl border border-border bg-surface p-6">
            <span className="text-sm font-semibold text-brand tabular-nums">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="mt-2 text-xl font-semibold text-foreground">{name}</h3>
            {description && <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>}
            {grades.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2" aria-label={`Grados de ${name}`}>
                {grades.map((g) => (
                  <li key={g} className="rounded-full border border-border bg-background px-3 py-1 text-sm text-foreground">
                    {g}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </Block>
  );
};

const whatsappHref = (site: SiteConfig): string => (site.whatsapp.number ? `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(site.whatsapp.message)}` : '');

export const InstitutionEnrollment = ({ site }: { site: SiteConfig }): JSX.Element | null => {
  const s = site.brand?.sections.enrollment;
  if (!s || !shown(s)) return null;
  const requirements = s.items.filter(({ key }) => key === 'requirement');
  const steps = s.items.filter(({ key }) => key === 'step');
  if (requirements.length === 0 && steps.length === 0) return null;
  const whatsapp = whatsappHref(site);
  return (
    <Block id="matricula" title={s.title} subtitle={s.subtitle} surface>
      <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-12">
        {requirements.length > 0 && (
          <div data-reveal style={revealDelay(120)} className="rounded-2xl border border-border bg-background p-6 md:p-8">
            <h3 className="text-lg font-semibold text-foreground">Requisitos</h3>
            <ul className="mt-5 space-y-3">
              {requirements.map(({ title }, i): JSX.Element => (
                <li key={`${title}-${i}`} className="flex gap-3 text-sm leading-6 text-foreground">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand" aria-hidden="true">
                    <MorphIcon icon={Check} size={12} />
                  </span>
                  {title}
                </li>
              ))}
            </ul>
          </div>
        )}
        {steps.length > 0 && (
          <ol data-reveal style={revealDelay(180)} className="space-y-4">
            {steps.map(({ title, text }, i): JSX.Element => (
              <li key={`${title}-${i}`} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-solid text-sm font-semibold text-white tabular-nums" aria-hidden="true">
                  {i + 1}
                </span>
                <div className="pt-1.5">
                  <h3 className="font-semibold text-foreground">{title}</h3>
                  {text && <p className="mt-1 text-sm leading-6 whitespace-pre-line text-muted-foreground">{text}</p>}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
      <div data-reveal style={revealDelay(240)} className="mt-10 flex flex-wrap gap-3">
        {whatsapp ? (
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-brand h-12 px-6 text-base">
            <MorphIcon icon={MessageCircle} size={18} />
            Quiero matricularme
          </a>
        ) : (
          <Link href="/contact" className="btn-brand h-12 px-6 text-base">
            <MorphIcon icon={Send} size={18} />
            Quiero matricularme
          </Link>
        )}
      </div>
    </Block>
  );
};

// Native <details>: works without JavaScript and keeps every answer in the page for search engines
export const InstitutionFaq = ({ site }: { site: SiteConfig }): JSX.Element | null => {
  const s = site.brand?.sections.faq;
  if (!s || !shown(s) || s.items.length === 0) return null;
  return (
    <Block id="preguntas" title={s.title} subtitle={s.subtitle}>
      <div data-reveal style={revealDelay(120)} className="mt-10 max-w-3xl divide-y divide-border rounded-2xl border border-border bg-surface">
        {s.items.map(({ title, text }, i): JSX.Element => (
          <details key={`${title}-${i}`} className="group px-5 md:px-6">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-5 font-semibold text-foreground [&::-webkit-details-marker]:hidden">
              {title}
              <span className="mt-0.5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true">
                <MorphIcon icon={ChevronDown} size={18} />
              </span>
            </summary>
            <p className="pb-5 text-sm leading-7 whitespace-pre-line text-muted-foreground">{text}</p>
          </details>
        ))}
      </div>
    </Block>
  );
};
