import type { Appointment, Attendee, JoinSessionResponse, Session } from '@/lib/api/grpc/gen/ltedu/meetings/v1/meetings';

export type { Appointment, Attendee, JoinSessionResponse as JoinInfo, Session as LiveSession };

// class: live class of the virtual classroom · tutoring: virtual tutoring · psychology: psychology appointment
export type LiveSource = 'class' | 'tutoring' | 'psychology';

// platform: video inside ListerCore Edu · meet: an external link (Zoom, Google Meet or another)
export type LiveProvider = 'platform' | 'meet';

export interface LiveAgenda {
  sessions: Session[];
  platformAvailable: boolean;
}

// RFC 3339 instants
export interface AgendaRange {
  from: string;
  to: string;
}

export interface LiveSessionCardProps {
  session: Session;
  now: number;
  showDay?: boolean;
}

// One day of the month grid; blank cells (before the 1st) have no date
export interface CalendarDay {
  // "2027-04-15" in Lima, empty for a blank cell
  date: string;
  day: number;
  sessions: Session[];
}

export interface LiveCalendarProps {
  slug: string;
  // "2026-11-20" in Lima
  today: string;
  now: number;
}

export interface LiveCalendarState {
  // "abril de 2027"
  title: string;
  days: CalendarDay[];
  selected: CalendarDay | null;
  total: number;
  isCurrentMonth: boolean;
  isLoading: boolean;
  error: string | null;
  reload: () => void;
  select: (date: string) => void;
  move: (months: -1 | 1) => void;
  goToday: () => void;
}

export interface AppointmentList {
  appointments: Appointment[];
  platformAvailable: boolean;
}

export interface AppointmentInput {
  id: string;
  caseId: string;
  // "2026-11-20T19:00" in Lima (datetime-local)
  scheduledAt: string;
  durationMin: number;
  mode: 'virtual' | 'in_person';
  provider: LiveProvider;
  link: string;
}

// Where a session stands for a participant: not open yet, open to join, over
export type LivePhase = 'upcoming' | 'open' | 'ended';

export interface ProviderPickerProps {
  id: string;
  provider: LiveProvider;
  link: string;
  platformAvailable: boolean;
  onProvider: (provider: LiveProvider) => void;
  onLink: (link: string) => void;
  linkError?: string;
  // Link optional now (tutoring: it can be added later)
  linkOptional?: boolean;
}

export interface LiveCallProps {
  serverUrl: string;
  token: string;
  onLeave: () => void;
}
