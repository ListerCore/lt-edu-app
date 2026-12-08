'use server';

import { runRpc } from '@/features/protected/academic/lib/run-rpc';
import { staffRpc } from '@/lib/api/grpc/teaching';
import type { AcademicResult, TeacherOption } from '../types';

// Most the API returns at once
const LIMIT = 300;

// Active teachers of the institution, for the teacher in charge of a room (StaffService.ListStaff). Only the name leaves
// the server: the staff record also holds documents and phones
export const getTeachersAction = async (slug: string): Promise<AcademicResult<TeacherOption[]>> =>
  runRpc(
    slug,
    (token) => staffRpc.list({ institutionSlug: slug, query: '', status: 'active', teachersOnly: true, limit: LIMIT, offset: 0 }, { token }),
    (d) => d.staff.map((s) => ({ value: s.id, label: `${s.surnames}, ${s.givenNames}` })),
  );
