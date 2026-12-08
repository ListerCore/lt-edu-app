import { Award, CalendarDays, ClipboardCheck, FileCheck } from 'lucide';
import type { ParsedTrackingInput, VerifiableDocument } from '../types';

// Alphabet of the tracking codes lt-edu-api issues (documents_issue.go trackingAlphabet): no i, l, o or u
export const TRACKING_PATTERN = /^[0-9abcdefghjkmnpqrstvwxyz]{12}$/;

// Verification code of a version or a signature, printed on the seal (documents_issue.go verificationCode)
export const VERIFICATION_PATTERN = /^[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/;

// Letters the alphabet leaves out because they read like digits: mapping them back is never ambiguous
const lookAlikes: Record<string, string> = { o: '0', i: '1', l: '1' };

// Lower-cases a typed tracking code, drops spaces and hyphens and undoes the look-alike letters
const normalizeTracking = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[\s-]/g, '')
    .replace(/[oil]/g, (letter): string => lookAlikes[letter] ?? letter);

// "abcd1234abcd" or "ABCD-1234-ABCD" -> "ABCD-1234-ABCD"; anything else comes back trimmed and upper-cased, so the
// pattern check rejects it
export const normalizeVerificationCode = (value: string): string => {
  const compact = value.trim().toUpperCase().replace(/[\s-]/g, '');
  return /^[0-9A-F]{12}$/.test(compact) ? `${compact.slice(0, 4)}-${compact.slice(4, 8)}-${compact.slice(8)}` : value.trim().toUpperCase();
};

// The printed seal shows the whole link ("Seguimiento: https://…/seguimiento/<code>"), so a pasted link is accepted:
// its path gives the tracking code and its ?codigo= the verification code
const fromLink = (value: string): { tracking: string; code: string } | null => {
  const match = /\/seguimiento\/([^/?#\s]+)(?:[^?#\s]*)(\?[^#\s]*)?/i.exec(value);
  if (!match) return null;
  const code = new URLSearchParams(match[2] ?? '').get('codigo') ?? '';
  return { tracking: match[1], code };
};

// Reads both fields into the codes /seguimiento/[code] expects; a code typed in its own field wins over the one of
// a pasted link
export const parseTrackingInput = (tracking: string, code: string): ParsedTrackingInput => {
  const link = fromLink(tracking.trim());
  const rawTracking = normalizeTracking(link ? link.tracking : tracking.trim());
  const rawCode = code.trim() ? code : (link?.code ?? '');
  const verification = rawCode.trim() ? normalizeVerificationCode(rawCode) : '';
  return {
    tracking: TRACKING_PATTERN.test(rawTracking) ? rawTracking : null,
    code: verification === '' || VERIFICATION_PATTERN.test(verification) ? verification : null,
  };
};

// URL of the document page, the same one the QR of the seal opens
export const trackingHref = (tracking: string, code: string): string => `/seguimiento/${tracking}${code ? `?codigo=${encodeURIComponent(code)}` : ''}`;

// The four kinds documents.issued holds (migration 0032): only these carry a tracking code
export const verifiableDocuments: VerifiableDocument[] = [
  { icon: CalendarDays, title: 'Horarios de clase', description: 'Los horarios publicados por la institución para cada sección, docente o ambiente.' },
  { icon: ClipboardCheck, title: 'Actas de ubicación', description: 'También las de convalidación, revalidación y equivalencia de estudios.' },
  { icon: FileCheck, title: 'Actas de evaluación', description: 'Los resultados de evaluación firmados al cierre de cada periodo.' },
  { icon: Award, title: 'Constancias', description: 'De matrícula, de estudios y de conclusión de ciclo.' },
];
