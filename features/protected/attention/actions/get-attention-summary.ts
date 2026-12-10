'use server';

import { runRpc } from '@/features/protected/academic/lib/run-rpc';
import type { AcademicResult } from '@/features/protected/academic/types';
import { attentionRpc } from '@/lib/api/grpc/attention';
import type { AttentionSummary } from '../types';

// Counters of Atención al público (AttentionService.GetAttentionSummary)
export const getAttentionSummaryAction = async (slug: string): Promise<AcademicResult<AttentionSummary>> =>
  runRpc(
    slug,
    (token) => attentionRpc.summary({ institutionSlug: slug }, { token }),
    (d) => ({ newContactRequests: d.newContactRequests, pendingComplaints: d.pendingComplaints, dueSoonComplaints: d.dueSoonComplaints, overdueComplaints: d.overdueComplaints }),
  );
