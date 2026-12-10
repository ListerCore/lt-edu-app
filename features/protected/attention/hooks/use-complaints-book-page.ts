'use client';

import { useState } from 'react';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import { useToday } from '@/features/protected/academic/hooks/use-today';
import { bookYears } from '../data/attention-data';
import type { Complaint, ComplaintsBookPageState } from '../types';
import { useExportComplaints } from './use-export-complaints';
import { useGetAttentionSummary } from './use-get-attention-summary';
import { useGetComplaint } from './use-get-complaint';

// Combined hook of the Libro de Reclamaciones page: the book, its counters, the export and the sheet open in the dialog
export const useComplaintsBookPage = (): ComplaintsBookPageState => {
  const slug = useInstitutionSlug();
  const today = useToday();
  const list = useGetComplaint();
  const summary = useGetAttentionSummary(slug);
  const exporting = useExportComplaints();
  const [selected, setSelected] = useState<Complaint | null>(null);

  return {
    list,
    summary: summary.data,
    years: bookYears(today),
    exporting,
    selected,
    open: (complaint: Complaint): void => setSelected(complaint),
    close: (): void => setSelected(null),
    // The dialog stays open on the updated sheet (answer, resend)
    changed: (complaint: Complaint): void => {
      list.replace(complaint);
      summary.reload();
      setSelected(complaint);
    },
  };
};
