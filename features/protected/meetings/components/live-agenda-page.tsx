'use client';

import { useMemo, type JSX } from 'react';
import { AcademicPage, LoadError, PageSkeleton } from '@/features/protected/academic/components/academic-ui';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import { useNow } from '@/features/protected/apafa/hooks/use-now';
import { useWorkspace } from '@/features/protected/dashboard/hooks/use-workspace';
import { limaDate, livePhase } from '../data/meetings-data';
import { useLiveAgenda } from '../hooks/use-live-agenda';
import type { LiveSession } from '../types';
import { LiveCalendar } from './live-calendar';
import { LiveSessionCard } from './live-session-card';

// Clases en vivo: every live session of the person (their live classes, virtual tutoring and psychology
// appointments), today first, with the button to join when it opens, and a month calendar to look further ahead
export const LiveAgendaPage = (): JSX.Element => {
  const slug = useInstitutionSlug();
  const { role } = useWorkspace();
  const family = role === 'student' || role === 'guardian';
  const { data, error, reload } = useLiveAgenda(slug);
  const now = useNow();
  const today = now ? limaDate(now) : '';
  const groups = useMemo(() => {
    const list = (data?.sessions ?? []).filter((s) => livePhase(s.startsAt, s.durationMin, now) !== 'ended' || s.isHost);
    return {
      today: list.filter((s) => limaDate(s.startsAt) <= today && livePhase(s.startsAt, s.durationMin, now) !== 'ended'),
      ahead: list.filter((s) => limaDate(s.startsAt) > today),
    };
  }, [data, today, now]);
  return (
    <AcademicPage wide titleId="live-title" title="Clases en vivo" description={family ? 'Tus clases en vivo, tutorías y citas. El botón para entrar se activa 15 minutos antes.' : 'Las clases en vivo de tus aulas, tus tutorías virtuales y citas. Se programan desde el aula virtual, la tutoría o psicología, en la plataforma o con un enlace de Zoom, Google Meet u otro servicio.'} context={null}>
      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : !data ? (
        <PageSkeleton />
      ) : (
        <div className="space-y-8">
          <AgendaGroup id="live-today" title="Hoy" now={now} sessions={groups.today} empty="No tienes sesiones en vivo hoy." />
          <AgendaGroup id="live-ahead" title="Próximas" now={now} sessions={groups.ahead} empty="No hay sesiones en las próximas dos semanas." showDay />
          {today && <LiveCalendar slug={slug} today={today} now={now} />}
        </div>
      )}
    </AcademicPage>
  );
};

const AgendaGroup = ({ id, title, now, sessions, empty, showDay }: { id: string; title: string; now: number; sessions: LiveSession[]; empty: string; showDay?: boolean }): JSX.Element => (
  <section aria-labelledby={id} className="space-y-3">
    <h2 id={id} className="text-sm font-semibold text-foreground">
      {title}
    </h2>
    {sessions.length === 0 ? (
      <p className="rounded-2xl border border-dashed border-border px-6 py-8 text-center text-sm text-muted-foreground">{empty}</p>
    ) : (
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {sessions.map((s) => (
          <li key={`${s.source}-${s.id}`}>
            <LiveSessionCard session={s} now={now} showDay={showDay} />
          </li>
        ))}
      </ul>
    )}
  </section>
);
