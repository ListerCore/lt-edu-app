'use client';

import { useTransition } from 'react';
import { runAcademicAction } from '@/features/protected/academic/hooks/use-academic-form';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import { resendComplaintMailAction } from '../actions/resend-complaint-mail';
import type { Complaint, ResendComplaintMailState } from '../types';

// Mails a sheet again (manual resend, D-07) and hands back the sheet with its new mail states
export const useResendComplaintMail = (onResent: (complaint: Complaint) => void): ResendComplaintMailState => {
  const slug = useInstitutionSlug();
  const [isPending, startTransition] = useTransition();
  const resend = (complaint: Complaint): void =>
    startTransition(async (): Promise<void> => {
      const result = await runAcademicAction(resendComplaintMailAction(slug, complaint.id));
      if (result.ok) onResent(result.data);
    });
  return { resend, isPending };
};
