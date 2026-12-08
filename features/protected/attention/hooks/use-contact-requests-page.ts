'use client';

import { useState } from 'react';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import type { ContactRequest, ContactRequestsPageState } from '../types';
import { useGetAttentionSummary } from './use-get-attention-summary';
import { useGetContactRequest } from './use-get-contact-request';

// Combined hook of the Consultas page: the inbox, the count of new inquiries and the inquiry open in the dialog
export const useContactRequestsPage = (): ContactRequestsPageState => {
  const slug = useInstitutionSlug();
  const list = useGetContactRequest();
  const summary = useGetAttentionSummary(slug);
  const [selected, setSelected] = useState<ContactRequest | null>(null);

  return {
    list,
    newCount: summary.data?.newContactRequests ?? 0,
    selected,
    open: (request: ContactRequest): void => setSelected(request),
    close: (): void => setSelected(null),
    saved: (request: ContactRequest): void => {
      list.replace(request);
      summary.reload();
      setSelected(null);
    },
  };
};
