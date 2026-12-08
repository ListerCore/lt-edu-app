'use server';

import { notFound, runRpc, validIds } from '@/features/protected/academic/lib/run-rpc';
import type { AcademicResult } from '@/features/protected/academic/types';
import { attentionRpc } from '@/lib/api/grpc/attention';
import { FILTER_PATTERN } from '../data/attention-data';
import type { ContactRequest, ContactStatusValues } from '../types';

// Moves an inquiry to another state with an internal note (AttentionService.SetContactRequestStatus)
export const setContactRequestStatusAction = async (slug: string, id: string, payload: ContactStatusValues): Promise<AcademicResult<ContactRequest>> =>
  validIds(id) && FILTER_PATTERN.test(payload.status) && typeof payload.note === 'string'
    ? runRpc(
        slug,
        (token) => attentionRpc.setContactStatus({ institutionSlug: slug, id, status: payload.status, note: payload.note }, { token }),
        (d) => d.request,
        'Estado actualizado.',
      )
    : notFound;
