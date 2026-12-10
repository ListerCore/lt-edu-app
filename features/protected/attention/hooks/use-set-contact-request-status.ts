'use client';

import { useAcademicForm } from '@/features/protected/academic/hooks/use-academic-form';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import { setContactRequestStatusAction } from '../actions/set-contact-request-status';
import { NOTE_MAX, validateContactStatus } from '../data/attention-data';
import type { ContactRequest, ContactStatusValues, SetContactRequestStatusState } from '../types';

// The status form of an inquiry: a new one opens as "en atención"; the note is trimmed before it is sent
export const useSetContactRequestStatus = (request: ContactRequest, onSaved: (request: ContactRequest) => void): SetContactRequestStatusState => {
  const slug = useInstitutionSlug();
  return useAcademicForm<ContactStatusValues, ContactRequest>({
    initial: { status: request.status === 'new' ? 'in_progress' : request.status, note: request.statusNote },
    validate: validateContactStatus,
    save: (values) => setContactRequestStatusAction(slug, request.id, { status: values.status, note: values.note.trim().slice(0, NOTE_MAX) }),
    onSaved,
  });
};
