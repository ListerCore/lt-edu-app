import type { AgendaRange, CalendarDay, LivePhase, LiveProvider, LiveSession, LiveSource } from '../types';

export const liveSources: LiveSource[] = ['class', 'tutoring', 'psychology'];

export const liveSourceLabels: Record<LiveSource, string> = { class: 'Clase en vivo', tutoring: 'Tutoría', psychology: 'Psicología' };

const providerLabels: Record<LiveProvider, string> = { platform: 'En la plataforma', meet: 'Videollamada externa' };

const callServices: { domain: string; name: string }[] = [
  { domain: 'zoom.us', name: 'Zoom' },
  { domain: 'zoom.com', name: 'Zoom' },
  { domain: 'meet.google.com', name: 'Google Meet' },
  { domain: 'teams.microsoft.com', name: 'Microsoft Teams' },
  { domain: 'teams.live.com', name: 'Microsoft Teams' },
];

// "Zoom", "Google Meet"… by the domain of the link; empty when it is another service or there is no link
export const callServiceName = (link: string): string => {
  if (!URL.canParse(link)) return '';
  const host = new URL(link).hostname;
  return callServices.find((s) => host === s.domain || host.endsWith(`.${s.domain}`))?.name ?? '';
};

// Where a session happens; the agenda brings no link, so it shows the general label
export const providerLabel = (provider: string, link = ''): string => (provider === 'platform' ? providerLabels.platform : callServiceName(link) || providerLabels.meet);
// The same inside a sentence: "en la plataforma", "por Zoom"
export const providerPhrase = (provider: string, link: string): string => (provider === 'platform' ? 'en la plataforma' : `por ${callServiceName(link) || 'videollamada externa'}`);

// An attendee LiveKit never confirmed in the room: what their record is, by the session's provider
export const linkClickLabels: Record<LiveProvider, string> = { meet: 'Solo clic en enlace', platform: 'Sin conexión confirmada' };

export const appointmentStatusLabels: Record<string, string> = { scheduled: 'Agendada', held: 'Realizada', missed: 'No asistió', cancelled: 'Cancelada' };

export const newMeetingLinks: { name: string; url: string }[] = [
  { name: 'Zoom', url: 'https://zoom.us/meeting/schedule' },
  { name: 'Google Meet', url: 'https://meet.google.com/new' },
];

// Participants enter from 15 minutes before the start until 30 minutes after the end; hosts any time
const EARLY_MS = 15 * 60_000;
const LATE_MS = 30 * 60_000;

export const livePhase = (startsAt: string, durationMin: number, now: number): LivePhase => {
  const start = new Date(startsAt).getTime();
  const end = start + durationMin * 60_000;
  if (now < start - EARLY_MS) return 'upcoming';
  if (now > end + LATE_MS) return 'ended';
  return 'open';
};

export const liveHref = (source: LiveSource, id: string): string => `/dashboard/live/${source}/${id}`;

export const isLiveSource = (v: string): v is LiveSource => (liveSources as string[]).includes(v);

const timeFormat = new Intl.DateTimeFormat('es-PE', { timeZone: 'America/Lima', hour: '2-digit', minute: '2-digit' });
const dayFormat = new Intl.DateTimeFormat('es-PE', { timeZone: 'America/Lima', weekday: 'long', day: 'numeric', month: 'long' });
const limaDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit' });

export const liveTime = (iso: string): string => timeFormat.format(new Date(iso));
export const liveDay = (iso: string): string => dayFormat.format(new Date(iso));
// "2026-11-20" in Lima, to group by day
export const limaDate = (iso: string | number): string => limaDay.format(new Date(iso));

// ---------- month calendar ----------

// Monday first
export const weekdayLabels = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

// Months are "2027-04" and their dates plain calendar days, so they are computed in UTC
const monthFormat = new Intl.DateTimeFormat('es-PE', { timeZone: 'UTC', month: 'long', year: 'numeric' });
const monthStart = (month: string, offset = 0): Date => {
  const [year, number] = month.split('-').map(Number);
  return new Date(Date.UTC(year, number - 1 + offset, 1));
};

export const monthTitle = (month: string): string => monthFormat.format(monthStart(month));
export const addMonths = (month: string, offset: number): string => monthStart(month, offset).toISOString().slice(0, 7);

// The whole month in Lima (UTC-5 all year)
export const monthRange = (month: string): AgendaRange => ({ from: `${month}-01T00:00:00-05:00`, to: `${addMonths(month, 1)}-01T00:00:00-05:00` });

// Days of the month with their sessions, after the blank cells that put the 1st under its weekday
export const monthDays = (month: string, sessions: LiveSession[]): CalendarDay[] => {
  const blanks = (monthStart(month).getUTCDay() + 6) % 7;
  const count = new Date(monthStart(month, 1).getTime() - 1).getUTCDate();
  return [
    ...Array.from({ length: blanks }, (): CalendarDay => ({ date: '', day: 0, sessions: [] })),
    ...Array.from({ length: count }, (_, i): CalendarDay => {
      const date = `${month}-${String(i + 1).padStart(2, '0')}`;
      return { date, day: i + 1, sessions: sessions.filter((s) => limaDate(s.startsAt) === date) };
    }),
  ];
};

// Time in the room: "< 1 min", "42 min", "1 h 05 min"
export const formatStay = (seconds: number): string => {
  const minutes = Math.floor(Math.max(0, seconds) / 60);
  if (minutes < 1) return '< 1 min';
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')} min`;
};
