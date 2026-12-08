'use server';

import { notFound, runRpc } from '@/features/protected/academic/lib/run-rpc';
import type { AcademicResult } from '@/features/protected/academic/types';
import { attentionRpc } from '@/lib/api/grpc/attention';
import { ATTENTION_MAX_PAGE_SIZE, ATTENTION_PAGE_SIZE, FILTER_PATTERN, validCursor, YEAR_PATTERN } from '../data/attention-data';
import type { Complaint, ComplaintFilters, ListQuery, Page } from '../types';

// Valid filters of the book
const validFilters = (f: ComplaintFilters): boolean => YEAR_PATTERN.test(f.year) && FILTER_PATTERN.test(f.status) && FILTER_PATTERN.test(f.due);

// The Libro de Reclamaciones, newest first (AttentionService.ListComplaints): filter=true pages with filters, filter=false the latest sheets
export const getComplaintAction = async (slug: string, query: ListQuery<ComplaintFilters>): Promise<AcademicResult<Page<Complaint>>> => {
  if (query.filter && (!validFilters(query.filters) || !validCursor(query.cursor))) return notFound;
  const request = query.filter
    ? {
        institutionSlug: slug,
        year: query.filters.year ? Number(query.filters.year) : 0,
        status: query.filters.status,
        due: query.filters.due,
        beforeAt: query.cursor.beforeAt,
        beforeId: query.cursor.beforeId,
        limit: ATTENTION_PAGE_SIZE,
      }
    : { institutionSlug: slug, year: 0, status: '', due: 'any', beforeAt: '', beforeId: '', limit: ATTENTION_MAX_PAGE_SIZE };
  return runRpc(
    slug,
    (token) => attentionRpc.complaints(request, { token }),
    (d) => ({ items: d.complaints, hasMore: d.hasMore, nextBeforeAt: d.nextBeforeAt, nextBeforeId: d.nextBeforeId }),
  );
};
