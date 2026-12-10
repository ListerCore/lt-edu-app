import type { Complaint, ContactRequest } from '@/lib/api/grpc/gen/ltedu/attention/v1/attention';
import type { RemoteState } from '@/features/protected/academic/types';

export type { Complaint, ContactRequest };

export type ContactStatus = 'new' | 'in_progress' | 'answered' | 'archived';

export type ComplaintDue = 'any' | 'open' | 'due_soon' | 'overdue';

export interface ContactFilters {
  status: string;
  topic: string;
  from: string;
  to: string;
}

export interface ComplaintFilters {
  // '' or a year ("2026")
  year: string;
  status: string;
  due: ComplaintDue;
}

export interface Cursor {
  beforeAt: string;
  beforeId: string;
}

// The single GET of a list endpoint: filter=true pages with filters and cursor, filter=false brings the first
// page the API allows (its maximum) without filters
export type ListQuery<F> = { filter: true; filters: F; cursor: Cursor } | { filter: false };

export interface Page<T> {
  items: T[];
  hasMore: boolean;
  nextBeforeAt: string;
  nextBeforeId: string;
}

export interface AttentionSummary {
  newContactRequests: number;
  pendingComplaints: number;
  dueSoonComplaints: number;
  overdueComplaints: number;
}

export interface ExportFile {
  fileName: string;
  base64: string;
}

// A paged list: loading, empty, error and success are derived from these
export interface PagedListState<T, F> {
  items: T[];
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  filters: F;
  isFiltered: boolean;
  setFilter: <K extends keyof F>(key: K, value: F[K]) => void;
  clearFilters: () => void;
  loadMore: () => void;
  reload: () => void;
  // Puts an updated row in place (after a change in the detail)
  replace: (item: T) => void;
}

export type AttentionSummaryState = RemoteState<AttentionSummary>;

export interface ContactStatusValues {
  status: string;
  note: string;
}

export interface AnswerValues {
  response: string;
}

// The status form of one inquiry
export interface SetContactRequestStatusState {
  values: ContactStatusValues;
  errors: Record<string, string>;
  isPending: boolean;
  setField: <K extends keyof ContactStatusValues>(key: K, value: ContactStatusValues[K]) => void;
  submit: () => void;
}

// The answer form of one sheet
export interface AnswerComplaintState {
  values: AnswerValues;
  errors: Record<string, string>;
  isPending: boolean;
  setField: <K extends keyof AnswerValues>(key: K, value: AnswerValues[K]) => void;
  submit: () => void;
}

export interface ResendComplaintMailState {
  resend: (complaint: Complaint) => void;
  isPending: boolean;
}

export interface ExportComplaintsState {
  // Downloads the CSV of a year ('' for every year)
  exportYear: (year: string) => void;
  isPending: boolean;
}

// Everything the Consultas page shows
export interface ContactRequestsPageState {
  list: PagedListState<ContactRequest, ContactFilters>;
  newCount: number;
  selected: ContactRequest | null;
  open: (request: ContactRequest) => void;
  close: () => void;
  saved: (request: ContactRequest) => void;
}

// Everything the Libro de Reclamaciones page shows
export interface ComplaintsBookPageState {
  list: PagedListState<Complaint, ComplaintFilters>;
  summary: AttentionSummary | null;
  years: string[];
  exporting: ExportComplaintsState;
  selected: Complaint | null;
  open: (complaint: Complaint) => void;
  close: () => void;
  changed: (complaint: Complaint) => void;
}

export interface ContactRequestDialogProps {
  request: ContactRequest;
  onClose: () => void;
  onSaved: (request: ContactRequest) => void;
}

export interface ComplaintDialogProps {
  complaint: Complaint;
  onClose: () => void;
  onChanged: (complaint: Complaint) => void;
}

export interface DetailRowProps {
  label: string;
  children: React.ReactNode;
}

export interface SummaryTileProps {
  label: string;
  value: number | null;
  tone: 'neutral' | 'warning' | 'danger';
}
