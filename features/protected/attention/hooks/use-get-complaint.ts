'use client';

import { useCallback } from 'react';
import type { AcademicResult } from '@/features/protected/academic/types';
import { getComplaintAction } from '../actions/get-complaint';
import { EMPTY_COMPLAINT_FILTERS } from '../data/attention-data';
import type { Complaint, ComplaintFilters, Cursor, Page, PagedListState } from '../types';
import { usePagedList } from './use-paged-list';

// The Libro de Reclamaciones with its filters and "load more" (filter=true of getComplaintAction)
export const useGetComplaint = (): PagedListState<Complaint, ComplaintFilters> => {
  const fetchPage = useCallback((slug: string, filters: ComplaintFilters, cursor: Cursor): Promise<AcademicResult<Page<Complaint>>> => getComplaintAction(slug, { filter: true, filters, cursor }), []);
  return usePagedList(fetchPage, EMPTY_COMPLAINT_FILTERS);
};
