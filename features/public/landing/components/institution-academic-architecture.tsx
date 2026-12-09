import type { CSSProperties, JSX } from 'react';
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CalendarRange,
  ClipboardCheck,
  FileText,
  FlaskConical,
  GraduationCap,
  Laptop,
  Layers,
  MessagesSquare,
  PlayCircle,
  Shapes,
} from 'lucide';
import type { IconInput } from 'morphicons/react';
import { MorphIcon } from '@/components/ui/morph-icon';
import { revealDelay } from '@/lib/reveal';
import {
  resolvePublicAcademicArchitecture,
  type AcademicArchitectureField,
  type StructureComponentKind,
  type StructureFieldKind,
} from '@/lib/site-structure-architecture';
import type { SiteConfig } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Highlighted } from './highlighted';

const FIELD_ICON: Record<StructureFieldKind, IconInput> = {
  field_science: FlaskConical,
  field_humanities: BookOpen,
  field_general: Shapes,
};

const COMPONENT_ICON: Record<StructureComponentKind, IconInput> = {
  component_material: FileText,
  component_book: BookOpen,
  component_eval: ClipboardCheck,
  component_forum: MessagesSquare,
  component_video: PlayCircle,
  component_live: Laptop,
};

const FieldCard = ({ field, index }: { field: AcademicArchitectureField; index: number }): JSX.Element => {
  const isHumanities = field.kind === 'field_humanities';
  const isScience = field.kind === 'field_science';
  const splitTwoColumns = field.areas.length >= 4;
  const half = Math.ceil(field.areas.length / 2);
  const leftAreas = splitTwoColumns ? field.areas.slice(0, half) : field.areas;
  const rightAreas = splitTwoColumns ? field.areas.slice(half) : [];

  return (
    <div
      data-reveal
      style={revealDelay(220 + index * 60)}
      className={cn(
        'site-card overflow-hidden rounded-(--site-radius) border bg-(--site-card) shadow-(--site-shadow)',
        isHumanities ? 'border-amber-500/30 dark:border-amber-400/25' : 'border-brand/25',
      )}
    >
      <div
        className={cn(
          'flex items-stretch border-b',
          isHumanities
            ? 'border-amber-500/20 bg-amber-500/15 dark:border-amber-400/20 dark:bg-amber-400/15'
            : isScience
              ? 'border-brand/15 bg-brand-soft/80 dark:bg-brand-soft/30'
              : 'border-border bg-secondary/75',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'flex w-14 shrink-0 items-center justify-center',
            isHumanities
              ? 'bg-amber-700 text-white dark:bg-amber-600'
              : 'bg-(--brand-solid) text-(--brand-foreground)',
          )}
        >
          <MorphIcon icon={FIELD_ICON[field.kind]} size={20} />
        </span>
        <h3 className="flex min-w-0 flex-1 items-center px-4 py-3 text-base font-semibold text-foreground sm:text-lg">
          <Highlighted text={field.title} variant="brand" />
        </h3>
      </div>

      {field.areas.length > 0 && (
        <div
          className={cn(
            'p-5 text-sm leading-6 text-foreground',
            splitTwoColumns && 'grid gap-4 sm:grid-cols-2 sm:gap-0 sm:divide-x sm:divide-border',
          )}
        >
          <ul className={cn('space-y-1.5', splitTwoColumns && 'sm:pr-5')}>
            {leftAreas.map((area, i) => (
              <li key={`${area}-${i}`} className="flex items-start gap-2.5">
                <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" />
                <span className="min-w-0">
                  <Highlighted text={area} variant="brand" />
                </span>
              </li>
            ))}
          </ul>
          {splitTwoColumns && rightAreas.length > 0 && (
            <ul className="space-y-1.5 sm:pl-5">
              {rightAreas.map((area, i) => (
                <li key={`${area}-${i}`} className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-amber-600 dark:bg-amber-400" />
                  <span className="min-w-0">
                    <Highlighted text={area} variant="brand" />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

// Hierarchical 4-level academic architecture diagram for the structure section.
export const InstitutionAcademicArchitecture = ({ site }: { site: SiteConfig }): JSX.Element => {
  const model = resolvePublicAcademicArchitecture(site);
  const periodCount = model.periods.length;
  const fieldCount = model.fields.length;
  const componentCount = model.components.length;

  return (
    <div className="mt-12 space-y-6">
      {/* Level 1: Root Node */}
      <div data-reveal style={revealDelay(80)} className="flex flex-col items-center">
        <div className="flex w-full max-w-md items-center gap-4 rounded-2xl bg-(--brand-solid) px-6 py-4 text-(--brand-foreground) shadow-(--site-shadow)">
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white/15"
          >
            <MorphIcon icon={CalendarRange} size={24} />
          </span>
          <div className="min-w-0">
            <h3 className="text-lg font-bold tracking-tight sm:text-xl">
              <Highlighted text={model.rootTitle} variant="inverted" />
            </h3>
            {model.rootSubtitle && (
              <p className="mt-0.5 text-sm opacity-90">
                <Highlighted text={model.rootSubtitle} variant="inverted" />
              </p>
            )}
          </div>
        </div>
        {periodCount > 0 && (
          <span aria-hidden="true" className="site-connector h-6 w-0.5 bg-brand/35" />
        )}
      </div>

      {/* Level 2: Periods / Levels & Grades Tree */}
      {periodCount > 0 && (
        <div className="relative">
          {periodCount > 1 && (
            <span
              aria-hidden="true"
              className="site-connector pointer-events-none absolute top-0 right-[24%] left-[24%] hidden h-0.5 bg-brand/35 lg:block"
            />
          )}
          <div
            className={cn(
              'grid gap-8',
              periodCount === 1
                ? 'mx-auto max-w-3xl'
                : periodCount === 2
                  ? 'lg:grid-cols-2'
                  : 'lg:grid-cols-3',
            )}
          >
            {model.periods.map((period, pIdx) => {
              const cols = Math.min(Math.max(period.grades.length, 1), 4);
              return (
                <div
                  key={`${period.title}-${pIdx}`}
                  data-reveal
                  style={revealDelay(120 + pIdx * 60)}
                  className="flex flex-col items-center"
                >
                  {periodCount > 1 && (
                    <span aria-hidden="true" className="site-connector hidden h-5 w-0.5 bg-brand/35 lg:block" />
                  )}
                  <div className="flex w-full max-w-sm items-center gap-3 rounded-2xl border border-brand/20 bg-brand-soft/65 px-5 py-3.5 shadow-xs dark:border-brand/30 dark:bg-brand-soft/25">
                    <span
                      aria-hidden="true"
                      className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-(--brand-solid)/12 text-brand dark:bg-white/10"
                    >
                      <MorphIcon icon={CalendarDays} size={20} />
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-base font-bold text-foreground">
                        <Highlighted text={period.title} variant="brand" />
                      </h4>
                      {period.subtitle && (
                        <p className="text-xs font-medium text-muted-foreground sm:text-sm">
                          <Highlighted text={period.subtitle} variant="brand" />
                        </p>
                      )}
                    </div>
                  </div>

                  {period.grades.length > 0 && (
                    <>
                      <span aria-hidden="true" className="site-connector h-4 w-0.5 bg-brand/30" />
                      <ul
                        aria-label={`Grados de ${period.title}`}
                        className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-(--grade-cols)"
                        style={{ '--grade-cols': `repeat(${cols}, minmax(0, 1fr))` } as CSSProperties}
                      >
                        {period.grades.map((grade, gIdx) => (
                          <li
                            key={`${grade}-${gIdx}`}
                            className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-amber-500/25 bg-amber-500/[0.09] px-3 py-3 text-center shadow-2xs dark:border-amber-400/25 dark:bg-amber-400/[0.08]"
                          >
                            <MorphIcon
                              icon={GraduationCap}
                              size={18}
                              className="text-amber-700 dark:text-amber-300"
                              aria-hidden="true"
                            />
                            <span className="text-xs font-bold leading-snug text-foreground sm:text-sm">
                              {grade}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Connector 1 + Level 3: Curriculum Fields / Areas */}
      {fieldCount > 0 && (
        <div className="space-y-5 pt-2">
          <div data-reveal style={revealDelay(190)} className="relative flex items-center justify-center">
            <span
              aria-hidden="true"
              className="site-connector pointer-events-none absolute right-[12%] left-[12%] hidden h-0.5 bg-brand/25 sm:block"
            />
            <span className="relative rounded-full border border-brand/25 bg-brand-soft px-5 py-1.5 text-center text-xs font-semibold text-brand shadow-2xs sm:text-sm">
              <Highlighted text={model.curriculumHeading} variant="brand" />
            </span>
          </div>

          <div
            className={cn(
              'grid gap-5',
              fieldCount === 1
                ? 'mx-auto max-w-3xl'
                : fieldCount === 2
                  ? 'lg:grid-cols-2'
                  : 'lg:grid-cols-3',
            )}
          >
            {model.fields.map((field, fIdx) => (
              <FieldCard key={`${field.title}-${fIdx}`} field={field} index={fIdx} />
            ))}
          </div>
        </div>
      )}

      {/* Connector 2 + Level 4: Learning Units & Components */}
      {model.showUnits && (
        <div className="space-y-6 pt-2">
          <div data-reveal style={revealDelay(260)} className="relative flex items-center justify-center">
            <span
              aria-hidden="true"
              className="site-connector pointer-events-none absolute right-[12%] left-[12%] hidden h-0.5 bg-brand/25 sm:block"
            />
            <span className="relative rounded-full border border-brand/25 bg-brand-soft px-5 py-1.5 text-center text-xs font-semibold text-brand shadow-2xs sm:text-sm">
              <Highlighted text={model.unitHeading} variant="brand" />
            </span>
          </div>

          <div
            data-reveal
            style={revealDelay(300)}
            className="flex flex-col items-stretch gap-4 lg:flex-row lg:items-center"
          >
            {/* Left card: Learning units */}
            <div className="flex items-center gap-4 rounded-2xl border border-brand/20 bg-brand-soft/45 p-5 shadow-2xs lg:w-64 lg:shrink-0 dark:bg-brand-soft/20">
              <span
                aria-hidden="true"
                className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-(--brand-solid) text-(--brand-foreground)"
              >
                <MorphIcon icon={Layers} size={22} />
              </span>
              <div className="min-w-0">
                <h4 className="text-base font-bold leading-snug text-foreground">
                  <Highlighted text={model.unitTitle} variant="brand" />
                </h4>
                {model.unitSubtitle && (
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    <Highlighted text={model.unitSubtitle} variant="brand" />
                  </p>
                )}
              </div>
            </div>

            {componentCount > 0 && (
              <>
                {/* Arrow */}
                <div aria-hidden="true" className="flex justify-center text-amber-500 lg:shrink-0">
                  <MorphIcon icon={ArrowRight} size={24} className="hidden lg:block" />
                  <MorphIcon icon={ArrowDown} size={22} className="lg:hidden" />
                </div>

                {/* Right container: Unit components */}
                <div className="relative flex-1 rounded-2xl border border-brand/30 bg-(--site-card) px-4 pt-7 pb-5 shadow-(--site-shadow)">
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-(--brand-solid) px-5 py-1 text-xs font-semibold whitespace-nowrap text-(--brand-foreground) shadow-sm sm:text-sm">
                    <Highlighted text={model.componentsHeading} variant="inverted" />
                  </span>
                  <ul
                    className="grid gap-4 sm:grid-cols-2 lg:grid-cols-(--comp-cols) lg:gap-0 lg:divide-x lg:divide-border"
                    style={
                      {
                        '--comp-cols': `repeat(${Math.min(Math.max(componentCount, 1), 5)}, minmax(0, 1fr))`,
                      } as CSSProperties
                    }
                  >
                    {model.components.map((comp, cIdx) => (
                      <li key={`${comp.title}-${cIdx}`} className="flex items-start gap-3 lg:px-3.5 first:lg:pl-1 last:lg:pr-1">
                        <span
                          aria-hidden="true"
                          className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-brand/20 bg-brand-soft/60 text-brand"
                        >
                          <MorphIcon icon={COMPONENT_ICON[comp.kind]} size={17} />
                        </span>
                        <div className="min-w-0">
                          <h5 className="text-xs font-bold leading-snug text-foreground sm:text-sm">
                            <Highlighted text={comp.title} variant="brand" />
                          </h5>
                          {comp.detail && (
                            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                              <Highlighted text={comp.detail} variant="brand" />
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
