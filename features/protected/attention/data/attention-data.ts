import { UUID_PATTERN } from '@/features/protected/academic/data/academic-data';
import type { AnswerValues, ComplaintDue, ComplaintFilters, ContactFilters, ContactStatus, ContactStatusValues, Cursor } from '../types';

export const ATTENTION_PAGE_SIZE = 30;

// The largest page the API serves (attentionMaxPageSize in lt-edu-api)
export const ATTENTION_MAX_PAGE_SIZE = 100;

// A status, topic or term filter ('' for none)
export const FILTER_PATTERN = /^[a-z_]{0,20}$/;

// '' or a four-digit year
export const YEAR_PATTERN = /^(\d{4})?$/;

export const FIRST_PAGE: Cursor = { beforeAt: '', beforeId: '' };

// Both parts of the cursor or neither
export const validCursor = (c: Cursor): boolean => (c.beforeAt === '' && c.beforeId === '') || (c.beforeAt.length <= 40 && UUID_PATTERN.test(c.beforeId));

export const contactStatusLabels: Record<ContactStatus, string> = {
  new: 'Nueva',
  in_progress: 'En atención',
  answered: 'Atendida',
  archived: 'Archivada',
};

export const contactStatusClass: Record<string, string> = {
  new: 'bg-brand-soft text-brand',
  in_progress: 'bg-warning/12 text-warning',
  answered: 'bg-success/12 text-success',
  archived: 'bg-secondary text-muted-foreground',
};

// The values of the public form (features/public/contact/data/contact-data.ts) as secretaría reads them
export const contactTopicLabels: Record<string, string> = {
  admission: 'Admisión',
  academic: 'Académico',
  payments: 'Pagos',
  documents: 'Documentos',
  platform: 'Plataforma',
  other: 'Otro',
};

export const contactRelationLabels: Record<string, string> = {
  applicant: 'Postulante',
  guardian: 'Familiar o apoderado',
  other: 'Otra persona',
};

export const complaintKindLabels: Record<string, string> = { claim: 'Reclamo', complaint: 'Queja' };

export const documentTypeLabels: Record<string, string> = { dni: 'DNI', ce: 'Carné de extranjería', passport: 'Pasaporte', ruc: 'RUC' };

export const complaintStatusLabels: Record<string, string> = { pending: 'Pendiente', answered: 'Respondida' };

export const complaintDueLabels: Record<ComplaintDue, string> = {
  any: 'Todas',
  open: 'Pendientes',
  due_soon: 'Por vencer (3 días hábiles)',
  overdue: 'Vencidas',
};

export const mailStatusLabels: Record<string, string> = {
  none: 'Sin respuesta aún',
  pending: 'Enviando',
  sent: 'Enviado',
  failed: 'No se pudo enviar',
  skipped: 'Omitido',
};

export const mailStatusClass: Record<string, string> = {
  none: 'bg-secondary text-muted-foreground',
  pending: 'bg-secondary text-muted-foreground',
  sent: 'bg-success/12 text-success',
  failed: 'bg-destructive/12 text-destructive',
  skipped: 'bg-secondary text-muted-foreground',
};

export const EMPTY_CONTACT_FILTERS: ContactFilters = { status: '', topic: '', from: '', to: '' };

export const EMPTY_COMPLAINT_FILTERS: ComplaintFilters = { year: '', status: '', due: 'any' };

export const RESPONSE_MIN = 10;
export const RESPONSE_MAX = 4000;
export const NOTE_MAX = 500;

// Checks of the status form before the API (which checks again)
export const validateContactStatus = (values: ContactStatusValues): Record<string, string> => {
  const errors: Record<string, string> = {};
  if (!(values.status in contactStatusLabels)) errors.status = 'Elige un estado.';
  if (values.note.trim().length > NOTE_MAX) errors.note = `La nota admite hasta ${NOTE_MAX} caracteres.`;
  return errors;
};

// Checks of the answer form before the API (which checks again)
export const validateAnswer = (values: AnswerValues): Record<string, string> => {
  const length = [...values.response.trim()].length;
  if (length < RESPONSE_MIN) return { response: `Escribe la respuesta (mínimo ${RESPONSE_MIN} caracteres).` };
  if (length > RESPONSE_MAX) return { response: `La respuesta admite hasta ${RESPONSE_MAX} caracteres.` };
  return {};
};

// Lima time, the same on the server and in the browser
const dateTimeFormat = new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'America/Lima' });
const civilFormat = new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });

// An instant of the API as Lima date and time
export const formatInstant = (value: string): string => (value ? dateTimeFormat.format(new Date(value)) : '—');

// "2026-12-31" (a civil date) -> "31/12/2026"
export const formatCivil = (value: string): string => (/^\d{4}-\d{2}-\d{2}$/.test(value) ? civilFormat.format(new Date(`${value}T00:00:00Z`)) : '—');

// What the book shows for a sheet's term
export const termLabel = (status: string, daysLeft: number): { label: string; className: string } => {
  if (status === 'answered') return { label: 'Respondida', className: 'bg-success/12 text-success' };
  if (daysLeft < 0) return { label: `Vencida hace ${-daysLeft} ${-daysLeft === 1 ? 'día hábil' : 'días hábiles'}`, className: 'bg-destructive/12 text-destructive' };
  if (daysLeft === 0) return { label: 'Vence hoy', className: 'bg-destructive/12 text-destructive' };
  if (daysLeft <= 3) return { label: `Quedan ${daysLeft} ${daysLeft === 1 ? 'día hábil' : 'días hábiles'}`, className: 'bg-warning/12 text-warning' };
  return { label: `Quedan ${daysLeft} días hábiles`, className: 'bg-secondary text-foreground' };
};

// Years the book can be filtered or exported by, from the platform's first book (2026) to today's ("YYYY-MM-DD");
// none while today is unknown (prerender), so no date is baked into the page
export const bookYears = (today: string): string[] => {
  const current = /^\d{4}-/.test(today) ? Number(today.slice(0, 4)) : 0;
  return current ? Array.from({ length: Math.max(1, current - 2026 + 1) }, (_, i) => String(current - i)) : [];
};
