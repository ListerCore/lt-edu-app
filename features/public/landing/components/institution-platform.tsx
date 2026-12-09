import type { JSX } from 'react';
import { CalendarCheck, Check, ClipboardList, Clock, FileText, Play, TrendingUp, Video } from 'lucide';
import type { IconInput } from 'morphicons/react';
import { MorphIcon } from '@/components/ui/morph-icon';
import type { InstitutionType } from '@/features/protected/dashboard/types';
import { revealDelay } from '@/lib/reveal';
import { plainTitle } from '@/lib/site-sections';
import type { PlatformScreen } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Highlighted } from './highlighted';
import { card, CardImage, Heading, Section, shown, type BlockProps } from './institution-sections';

// "Así es tu aula virtual" (vivid style): cards with sample screens of the platform, drawn in markup so they take the
// institution's colors and stay sharp. The samples are decorative and say so; they state nothing about the institution

interface Sample {
  courses: [string, string, string];
  grades: [string, string, string];
}

// Course names and grading each kind would recognize
const samples: Record<InstitutionType, Sample> = {
  EBA: { courses: ['Comunicación', 'Matemática', 'Ciencia, Tecnología y Salud'], grades: ['A', 'AD', 'A'] },
  EBR: { courses: ['Comunicación', 'Matemática', 'Ciencia y Tecnología'], grades: ['A', 'AD', 'A'] },
  EBE: { courses: ['Comunicación', 'Personal Social', 'Psicomotriz'], grades: ['Logrado', 'En proceso', 'Logrado'] },
  CEPRE: { courses: ['Razonamiento Verbal', 'Razonamiento Matemático', 'Química'], grades: ['16', '18', '15'] },
  IEST: { courses: ['Comunicación', 'Matemática Aplicada', 'Informática'], grades: ['16', '17', '15'] },
};

const progress = ['w-[78%]', 'w-[92%]', 'w-[70%]'];
const panel = 'rounded-xl border border-border bg-background/80 p-3';

const ClassScreen = ({ courses }: Sample): JSX.Element => (
  <div className="grid grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-2.5">
    <div className="flex aspect-video flex-col justify-between rounded-xl p-3 [background:var(--site-fill)] text-white">
      <span className="flex w-fit items-center gap-1.5 rounded-md bg-black/40 px-2 py-0.5 text-[10px] font-bold">
        <span className="size-1.5 rounded-full bg-red-400" />
        EN VIVO
      </span>
      <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-white/25">
        <MorphIcon icon={Play} size={18} />
      </span>
      <span className="truncate text-[11px] font-semibold">{courses[1]}</span>
    </div>
    <div className={cn(panel, 'space-y-2 text-[11px]')}>
      <p className="font-bold text-foreground">Material</p>
      {['Guía de la clase', 'Ejercicios', 'Lecturas'].map((name) => (
        <p key={name} className="flex items-center gap-1.5 text-muted-foreground">
          <MorphIcon icon={FileText} size={12} />
          <span className="truncate">{name}</span>
        </p>
      ))}
    </div>
  </div>
);

const AssignmentsScreen = ({ courses }: Sample): JSX.Element => (
  <div className="space-y-2">
    {courses.map((course, i) => (
      <div key={course} className={cn(panel, 'flex items-center justify-between gap-2 py-2.5 text-[11px]')}>
        <span className="truncate font-semibold text-foreground">{course}</span>
        <span className={cn('flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 font-semibold', i === 0 ? 'bg-brand-soft text-brand' : 'bg-success/15 text-success')}>
          <MorphIcon icon={i === 0 ? Clock : Check} size={11} />
          {i === 0 ? 'Vence mañana' : 'Entregada'}
        </span>
      </div>
    ))}
  </div>
);

const GradesScreen = ({ courses, grades }: Sample): JSX.Element => (
  <div className={cn(panel, 'space-y-3.5 py-4 text-[11px]')}>
    {courses.map((course, i) => (
      <div key={course}>
        <div className="flex justify-between gap-2">
          <span className="truncate text-muted-foreground">{course}</span>
          <strong className="shrink-0 text-foreground">{grades[i]}</strong>
        </div>
        <div className="mt-1.5 h-1.5 rounded-full bg-secondary">
          <div className={cn('h-full rounded-full [background:var(--site-fill)]', progress[i])} />
        </div>
      </div>
    ))}
  </div>
);

const week = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'];

const AttendanceScreen = (): JSX.Element => (
  <div className={cn(panel, 'py-4')}>
    <p className="text-[11px] font-bold text-foreground">Esta semana</p>
    <div className="mt-3 grid grid-cols-5 gap-2">
      {week.map((day, i) => (
        <div key={day} className="text-center text-[11px] text-muted-foreground">
          <span className={cn('mx-auto mb-1.5 flex aspect-square max-w-11 items-center justify-center rounded-lg', i === 4 ? 'border border-dashed border-border' : 'bg-success/15 text-success')}>{i < 4 && <MorphIcon icon={Check} size={14} />}</span>
          {day}
        </div>
      ))}
    </div>
  </div>
);

const screens: Record<PlatformScreen, { icon: IconInput; Screen: (sample: Sample) => JSX.Element }> = {
  class: { icon: Video, Screen: ClassScreen },
  assignments: { icon: ClipboardList, Screen: AssignmentsScreen },
  grades: { icon: TrendingUp, Screen: GradesScreen },
  attendance: { icon: CalendarCheck, Screen: AttendanceScreen },
};

export const InstitutionPlatform = ({ site, alt }: BlockProps): JSX.Element | null => {
  const s = site.brand?.sections.platform;
  if (!shown(s) || s.items.length === 0) return null;
  const sample = samples[site.institutionType];
  return (
    <Section id="plataforma" alt={alt} site={site} k="platform">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)] lg:gap-14">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Heading id="plataforma-title" block={s} />
          <p className="mt-6 text-sm text-muted-foreground">Las pantallas muestran datos de ejemplo.</p>
        </div>
        <ul className="site-grid grid grid-cols-1 gap-(--site-gap) md:grid-cols-2">
          {s.items.map(({ key, title, text, imageUrl }, i): JSX.Element => {
            const { icon, Screen } = screens[key as PlatformScreen] ?? screens.class;
            return (
              <li key={`${title}-${i}`} data-reveal style={revealDelay(100 + i * 70)} className={cn(card, 'flex flex-col p-5')}>
                <CardImage src={imageUrl} alt={plainTitle(title)} />
                <div className="flex items-start gap-3.5">
                  <span aria-hidden="true" className="site-icon flex size-11 shrink-0 items-center justify-center rounded-(--site-radius-sm) bg-brand-soft text-brand">
                    <MorphIcon icon={icon} size={20} />
                  </span>
                  <div className="site-item">
                    <h3 className="text-xl font-extrabold tracking-tight text-foreground">
                      <Highlighted text={title} />
                    </h3>
                    {text && (
                      <p className="mt-1 text-sm leading-6 whitespace-pre-line text-muted-foreground">
                        <Highlighted text={text} variant="brand" />
                      </p>
                    )}
                  </div>
                </div>
                <div aria-hidden="true" className="site-screen mt-5 select-none">
                  <Screen {...sample} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
};
