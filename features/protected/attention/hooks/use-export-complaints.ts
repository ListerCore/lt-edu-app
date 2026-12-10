'use client';

import { useTransition } from 'react';
import { runAcademicAction } from '@/features/protected/academic/hooks/use-academic-form';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import { downloadBase64 } from '@/features/protected/closing/data/closing-data';
import { exportComplaintsAction } from '../actions/export-complaints';
import type { ExportComplaintsState } from '../types';

// Downloads the book of a year as CSV (UTF-8 with BOM, D-06)
export const useExportComplaints = (): ExportComplaintsState => {
  const slug = useInstitutionSlug();
  const [isPending, startTransition] = useTransition();
  const exportYear = (year: string): void =>
    startTransition(async (): Promise<void> => {
      const result = await runAcademicAction(exportComplaintsAction(slug, year), 'Libro exportado.');
      if (result.ok) downloadBase64(result.data.fileName, result.data.base64);
    });
  return { exportYear, isPending };
};
