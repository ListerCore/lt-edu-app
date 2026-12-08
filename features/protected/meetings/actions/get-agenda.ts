'use server';

import { runRpc } from '@/features/protected/academic/lib/run-rpc';
import type { AcademicResult } from '@/features/protected/academic/types';
import { meetingsRpc } from '@/lib/api/grpc/meetings';
import type { AgendaRange, LiveAgenda } from '../types';

// The person's live sessions between two instants, up to 62 days; without them, from a few hours ago (still open) to
// two weeks ahead (MeetingsService.GetAgenda)
export const getAgendaAction = async (slug: string, range: AgendaRange = { from: '', to: '' }): Promise<AcademicResult<LiveAgenda>> =>
  runRpc(
    slug,
    (token) => meetingsRpc.agenda({ institutionSlug: slug, from: range.from, to: range.to }, { token }),
    (d) => ({ sessions: d.sessions, platformAvailable: d.platformAvailable }),
  );
