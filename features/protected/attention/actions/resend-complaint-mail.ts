'use server';

import { notFound, runRpc, validIds } from '@/features/protected/academic/lib/run-rpc';
import type { AcademicResult } from '@/features/protected/academic/types';
import { attentionRpc } from '@/lib/api/grpc/attention';
import type { Complaint } from '../types';

// Mails the copy of the sheet again, and its answer when it was not delivered (AttentionService.ResendComplaintMail)
export const resendComplaintMailAction = async (slug: string, id: string): Promise<AcademicResult<Complaint>> =>
  validIds(id)
    ? runRpc(
        slug,
        (token) => attentionRpc.resend({ institutionSlug: slug, id }, { token }),
        (d) => d.complaint,
        'Reenviando el correo al consumidor.',
      )
    : notFound;
