'use client';

import { useCallback, useEffect, useState } from 'react';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import type { AcademicResult } from '@/features/protected/academic/types';
import { FIRST_PAGE } from '../data/attention-data';
import type { Cursor, Page, PagedListState } from '../types';

interface ListState<T> {
  // Filters + reload count the list belongs to; while it differs from the current one the page is loading
  key: string;
  items: T[];
  hasMore: boolean;
  cursor: Cursor | null;
  error: string | null;
}

// The cursor of the next page, or null on the last one
const cursorOf = <T>(page: Page<T>): Cursor | null => (page.hasMore ? { beforeAt: page.nextBeforeAt, beforeId: page.nextBeforeId } : null);

// A list paged with the API's cursor, newest first: filters reset it, "load more" follows the cursor of the last page.
// Shared by the list hooks of this module (use-get-contact-request, use-get-complaint)
export const usePagedList = <T extends { id: string }, F extends object>(fetchPage: (slug: string, filters: F, cursor: Cursor) => Promise<AcademicResult<Page<T>>>, emptyFilters: F): PagedListState<T, F> => {
  const slug = useInstitutionSlug();
  const [filters, setFilters] = useState<F>(emptyFilters);
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<ListState<T>>({ key: '', items: [], hasMore: false, cursor: null, error: null });
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const key = `${slug}|${JSON.stringify(filters)}|${version}`;

  useEffect(() => {
    let active = true;
    void fetchPage(slug, filters, FIRST_PAGE).then((result): void => {
      if (!active) return;
      setState(result.ok ? { key, items: result.data.items, hasMore: result.data.hasMore, cursor: cursorOf(result.data), error: null } : { key, items: [], hasMore: false, cursor: null, error: result.message });
    });
    return () => {
      active = false;
    };
    // key covers slug, filters and version
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const current = state.key === key;
  const loadMore = useCallback((): void => {
    if (!current || !state.cursor || isLoadingMore) return;
    setIsLoadingMore(true);
    void fetchPage(slug, filters, state.cursor)
      .then((result): void => {
        if (!result.ok) return;
        // A page of an older filter set is dropped
        setState((s) => (s.key === key ? { ...s, items: [...s.items, ...result.data.items], hasMore: result.data.hasMore, cursor: cursorOf(result.data) } : s));
      })
      .finally((): void => setIsLoadingMore(false));
  }, [current, state.cursor, isLoadingMore, fetchPage, slug, filters, key]);

  const setFilter = useCallback(<K extends keyof F>(k: K, value: F[K]): void => setFilters((f) => ({ ...f, [k]: value })), []);
  const clearFilters = useCallback((): void => setFilters(emptyFilters), [emptyFilters]);
  const reload = useCallback((): void => setVersion((v) => v + 1), []);
  const replace = useCallback((item: T): void => setState((s) => ({ ...s, items: s.items.map((x) => (x.id === item.id ? item : x)) })), []);

  const isFiltered = JSON.stringify(filters) !== JSON.stringify(emptyFilters);

  return { items: current ? state.items : [], isLoading: !current, isLoadingMore, error: current ? state.error : null, hasMore: current && state.hasMore, filters, isFiltered, setFilter, clearFilters, loadMore, reload, replace };
};
