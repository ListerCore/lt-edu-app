'use client';

import { useAcademicData } from '@/features/protected/academic/hooks/use-academic-data';
import { getAttentionSummaryAction } from '../actions/get-attention-summary';
import type { AttentionSummaryState } from '../types';

// No live event carries inquiries or sheets: the counters reload when the page asks
const noLiveRefresh = (): boolean => false;

// Counters of Atención al público for the badges and the book's header
export const useGetAttentionSummary = (slug: string): AttentionSummaryState => useAcademicData(`attention-summary:${slug}`, () => getAttentionSummaryAction(slug), noLiveRefresh);
