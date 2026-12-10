'use server';

import { notFound, runRpc, validIds } from '@/features/protected/academic/lib/run-rpc';
import type { AcademicResult } from '@/features/protected/academic/types';
import { attentionRpc } from '@/lib/api/grpc/attention';
import type { AnswerValues, Complaint } from '../types';

// Records the official answer of a sheet, once; the API mails it to the consumer (AttentionService.AnswerComplaint)
export const answerComplaintAction = async (slug: string, id: string, payload: AnswerValues): Promise<AcademicResult<Complaint>> =>
  validIds(id) && typeof payload.response === 'string'
    ? runRpc(
        slug,
        (token) => attentionRpc.answer({ institutionSlug: slug, id, response: payload.response }, { token }),
        (d) => d.complaint,
        'Respuesta registrada. Se enviará al correo del consumidor.',
      )
    : notFound;
