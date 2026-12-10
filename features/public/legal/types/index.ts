import type { TurnstileInstance } from '@marsidev/react-turnstile';
import type { ReactNode, RefObject } from 'react';

export interface LegalSection {
  id: string;
  title: string;
}

export interface LegalPageProps {
  code: string;
  eyebrow: string;
  title: string;
  highlight: string;
  summary: string;
  updatedAt: string;
  sections: LegalSection[];
  children: ReactNode;
}

export interface LegalBlockProps {
  id: string;
  index: number;
  title: string;
  children: ReactNode;
}

export type DocumentType = 'DNI' | 'CE' | 'PASAPORTE' | 'RUC';

export type ComplaintKind = 'RECLAMO' | 'QUEJA';

// Raw values as the form holds them
export interface ComplaintFormValues {
  fullName: string;
  documentType: DocumentType;
  documentNumber: string;
  address: string;
  phone: string;
  email: string;
  isMinor: boolean;
  guardianName: string;
  serviceDescription: string;
  amount: string;
  kind: ComplaintKind;
  detail: string;
  request: string;
  consent: boolean;
}

export type ComplaintField = keyof ComplaintFormValues;

export type ComplaintErrors = Partial<Record<ComplaintField | 'captcha', string>>;

// lt-edu-api's values for the document type and the kind of sheet
export type ComplaintDocumentType = 'dni' | 'ce' | 'passport' | 'ruc';

export type ComplaintKindValue = 'claim' | 'complaint';

// Shape the form hands to the server action: lt-edu-api's contract (English snake_case, like the rest of its JSON).
// The action adds institution_slug from the deployment's configuration, never from the browser
export interface ComplaintPayload {
  full_name: string;
  document_type: ComplaintDocumentType;
  document_number: string;
  address: string;
  phone: string;
  email: string;
  guardian_name: string | null;
  service_description: string;
  amount: number | null;
  kind: ComplaintKindValue;
  detail: string;
  request: string;
  accepted_at: string;
}

// Body of POST /api/v1/complaints
export interface ComplaintBody extends ComplaintPayload {
  institution_slug: string;
}

// 201 of POST /api/v1/complaints
export interface ComplaintCreated {
  id: string;
  code: string;
  filed_at: string;
  // YYYY-MM-DD (America/Lima): the 15th business day
  due_on: string;
}

export interface CreateComplaintResponse {
  ok: boolean;
  message: string;
  code?: string;
  dueOn?: string;
}

export interface SubmittedComplaint {
  code: string;
  // Formatted for the screen; null when the API did not say (development without APP__API__URL)
  dueOn: string | null;
}

export interface UseCreateComplaintResult {
  values: ComplaintFormValues;
  errors: ComplaintErrors;
  isPending: boolean;
  submitted: SubmittedComplaint | null;
  setField: <K extends ComplaintField>(field: K, value: ComplaintFormValues[K]) => void;
  // Turnstile widget and its single-use token (the token is sent with the form, lister-api verifies it)
  turnstileRef: RefObject<TurnstileInstance | null>;
  setCaptchaToken: (token: string | null) => void;
  submit: () => void;
  reset: () => void;
}
