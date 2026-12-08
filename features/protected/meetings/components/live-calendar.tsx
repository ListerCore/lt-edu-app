'use client';

import type { JSX } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import { LoadError } from '@/features/protected/academic/components/academic-ui';
import { cn } from '@/lib/utils';
import { liveDay, liveTime, weekdayLabels } from '../data/meetings-data';
import { useLiveCalendar } from '../hooks/use-live-calendar';
import type { CalendarDay, LiveCalendarProps } from '../types';
import { LiveSessionCard } from './live-session-card';

const navButton = 'inline-flex size-9 items-center justify-center rounded-lg border border-border text-foreground hover:bg-secondary';

// Month calendar of the live sessions: the days with sessions open their cards below
export const LiveCalendar = ({ slug, today, now }: LiveCalendarProps): JSX.Element => {
  const calendar = useLiveCalendar(slug, today);
  const { selected } = calendar;
  return (
    <section aria-labelledby="live-calendar" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="live-calendar" className="text-sm font-semibold text-foreground">
            Calendario
          </h2>
          <p className="text-sm text-muted-foreground first-letter:uppercase" aria-live="polite">
            {calendar.title}
            {!calendar.isLoading && !calendar.error && ` · ${calendar.total === 0 ? 'sin sesiones' : calendar.total === 1 ? '1 sesión' : `${calendar.total} sesiones`}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!calendar.isCurrentMonth && (
            <button type="button" className="btn-alt h-9 px-4 text-sm" onClick={calendar.goToday}>
              Hoy
            </button>
          )}
          <button type="button" className={navButton} aria-label="Mes anterior" onClick={(): void => calendar.move(-1)}>
            <MorphIcon icon={ChevronLeft} size={16} />
          </button>
          <button type="button" className={navButton} aria-label="Mes siguiente" onClick={(): void => calendar.move(1)}>
            <MorphIcon icon={ChevronRight} size={16} />
          </button>
        </div>
      </div>
      {calendar.error ? (
        <LoadError message={calendar.error} onRetry={calendar.reload} />
      ) : (
        <>
          <div className={cn('overflow-hidden rounded-2xl border border-border bg-background transition-opacity', calendar.isLoading && 'opacity-60')} aria-busy={calendar.isLoading}>
            <div aria-hidden="true" className="grid grid-cols-7 border-b border-border text-center text-xs font-medium text-muted-foreground">
              {weekdayLabels.map((label) => (
                <span key={label} className="py-2">
                  {label}
                </span>
              ))}
            </div>
            <ol className="grid grid-cols-7 gap-px p-1">
              {calendar.days.map((d, i) => (
                <li key={d.date || `blank-${i}`} aria-hidden={!d.date || undefined}>
                  {d.date && <DayCell day={d} isToday={d.date === today} isSelected={d.date === selected?.date} onSelect={calendar.select} />}
                </li>
              ))}
            </ol>
          </div>
          {selected && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-foreground first-letter:uppercase">{liveDay(selected.sessions[0].startsAt)}</h3>
              <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {selected.sessions.map((s) => (
                  <li key={`${s.source}-${s.id}`}>
                    <LiveSessionCard session={s} now={now} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  );
};

// A day: a button when it has sessions (hour and title on wide screens, how many on phones), plain otherwise
const DayCell = ({ day: d, isToday, isSelected, onSelect }: { day: CalendarDay; isToday: boolean; isSelected: boolean; onSelect: (date: string) => void }): JSX.Element => {
  const number = <span className={cn('inline-flex size-6 items-center justify-center rounded-full text-xs tabular-nums', isToday ? 'bg-brand-solid font-semibold text-white' : 'text-muted-foreground')}>{d.day}</span>;
  if (d.sessions.length === 0) return <div className="min-h-14 p-1 md:min-h-20">{number}</div>;
  return (
    <button type="button" aria-pressed={isSelected} aria-label={`${liveDay(d.sessions[0].startsAt)}: ${d.sessions.length === 1 ? '1 sesión' : `${d.sessions.length} sesiones`}`} onClick={(): void => onSelect(d.date)} className={cn('flex min-h-14 w-full flex-col items-start gap-1 rounded-lg border p-1 text-left hover:border-brand md:min-h-20', isSelected ? 'border-brand bg-brand-soft' : 'border-border bg-secondary')}>
      {number}
      <span className="self-center text-xs font-semibold text-brand md:hidden">{d.sessions.length}</span>
      {d.sessions.slice(0, 2).map((s) => (
        <span key={`${s.source}-${s.id}`} className="hidden w-full truncate text-xs text-foreground md:block">
          <span className="text-brand">{liveTime(s.startsAt)}</span> {s.title}
        </span>
      ))}
      {d.sessions.length > 2 && <span className="hidden text-xs text-muted-foreground md:block">y {d.sessions.length - 2} más</span>}
    </button>
  );
};
