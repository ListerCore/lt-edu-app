'use server';

import { DATE_PATTERN } from '@/features/protected/academic/data/academic-data';
import { notFound, runRpc } from '@/features/protected/academic/lib/run-rpc';
import type { AcademicResult } from '@/features/protected/academic/types';
import { attentionRpc } from '@/lib/api/grpc/attention';
import { ATTENTION_MAX_PAGE_SIZE, ATTENTION_PAGE_SIZE, FILTER_PATTERN, validCursor } from '../data/attention-data';
import type { ContactFilters, ContactRequest, ListQuery, Page } from '../types';

// Valid filters of the contact inbox
const validFilters = (f: ContactFilters): boolean => FILTER_PATTERN.test(f.status) && FILTER_PATTERN.test(f.topic) && (!f.from || DATE_PATTERN.test(f.from)) && (!f.to || DATE_PATTERN.test(f.to));

// The contact inbox, newest first (AttentionService.ListContactRequests): filter=true pages with filters, filter=false the latest ones
export const getContactRequestAction = async (slug: string, query: ListQuery<ContactFilters>): Promise<AcademicResult<Page<ContactRequest>>> => {
  if (query.filter && (!validFilters(query.filters) || !validCursor(query.cursor))) return notFound;
  const request = query.filter ? { institutionSlug: slug, ...query.filters, beforeAt: query.cursor.beforeAt, beforeId: query.cursor.beforeId, limit: ATTENTION_PAGE_SIZE } : { institutionSlug: slug, status: '', topic: '', from: '', to: '', beforeAt: '', beforeId: '', limit: ATTENTION_MAX_PAGE_SIZE };
  return runRpc(
    slug,
    (token) => attentionRpc.contactRequests(request, { token }),
    (d) => ({ items: d.requests, hasMore: d.hasMore, nextBeforeAt: d.nextBeforeAt, nextBeforeId: d.nextBeforeId }),
  );
};
