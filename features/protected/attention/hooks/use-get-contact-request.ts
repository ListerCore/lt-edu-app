'use client';

import { useCallback } from 'react';
import type { AcademicResult } from '@/features/protected/academic/types';
import { getContactRequestAction } from '../actions/get-contact-request';
import { EMPTY_CONTACT_FILTERS } from '../data/attention-data';
import type { ContactFilters, ContactRequest, Cursor, Page, PagedListState } from '../types';
import { usePagedList } from './use-paged-list';

// The contact inbox with its filters and "load more" (filter=true of getContactRequestAction)
export const useGetContactRequest = (): PagedListState<ContactRequest, ContactFilters> => {
  const fetchPage = useCallback((slug: string, filters: ContactFilters, cursor: Cursor): Promise<AcademicResult<Page<ContactRequest>>> => getContactRequestAction(slug, { filter: true, filters, cursor }), []);
  return usePagedList(fetchPage, EMPTY_CONTACT_FILTERS);
};
