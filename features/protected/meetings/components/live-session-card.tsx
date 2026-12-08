import Link from 'next/link';
import type { JSX } from 'react';
import { Brain, HeartHandshake, MonitorPlay, Video } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import { cn } from '@/lib/utils';
import { isLiveSource, liveDay, liveHref, livePhase, liveSourceLabels, liveTime, providerLabel } from '../data/meetings-data';
import type { LiveSessionCardProps } from '../types';

const sourceIcons = { class: MonitorPlay, tutoring: HeartHandshake, psychology: Brain };

// One live session: what, when, where, and the button to join while it is open (hosts, any time)
export const LiveSessionCard = ({ session: s, now, showDay }: LiveSessionCardProps): JSX.Element => {
  const phase = now ? livePhase(s.startsAt, s.durationMin, now) : 'upcoming';
  const canJoin = s.isHost || phase === 'open';
  const source = isLiveSource(s.source) ? s.source : 'class';
  const end = new Date(new Date(s.startsAt).getTime() + s.durationMin * 60_000).toISOString();
  return (
    <article className={cn('flex h-full flex-col gap-3 rounded-2xl border bg-background p-4', phase === 'open' ? 'border-brand' : 'border-border')}>
      <div className="flex items-start justify-between gap-2">
        <span className="pill bg-brand-soft text-brand">
          <MorphIcon icon={sourceIcons[source]} size={12} />
          {liveSourceLabels[source]}
        </span>
        {phase === 'open' && <span className="pill bg-success/15 text-success">Abierta</span>}
      </div>
      <div className="min-w-0">
        <h3 className="font-medium text-pretty text-foreground">{s.title}</h3>
        <p className="mt-0.5 text-sm text-muted-foreground">{s.context}</p>
      </div>
      <dl className="grid gap-1 text-sm">
        <div className="flex gap-2">
          <dt className="sr-only">Cuándo</dt>
          <dd className="text-foreground first-letter:uppercase">
            {showDay ? `${liveDay(s.startsAt)}, ` : ''}
            {liveTime(s.startsAt)} – {liveTime(end)}
          </dd>
        </div>
        <div className="flex flex-wrap gap-x-2 text-muted-foreground">
          <dt className="sr-only">Dónde</dt>
          <dd>{providerLabel(s.provider)}</dd>
          {s.hostName && <dd>· {s.isHost ? 'Tú eres anfitrión' : s.hostName}</dd>}
        </div>
      </dl>
      <div className="mt-auto">
        {canJoin ? (
          <Link href={liveHref(source, s.id)} className="btn-brand h-9 w-full justify-center px-4 text-sm">
            <MorphIcon icon={Video} size={16} />
            {s.isHost && phase !== 'open' ? 'Abrir sala' : 'Unirme'}
          </Link>
        ) : (
          <p className="rounded-lg bg-secondary px-3 py-2 text-center text-xs text-muted-foreground">{phase === 'ended' ? 'La sesión ya terminó.' : 'El botón se activa 15 minutos antes.'}</p>
        )}
      </div>
    </article>
  );
};
