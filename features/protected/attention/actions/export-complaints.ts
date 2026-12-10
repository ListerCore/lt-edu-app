'use server';

import { notFound, runRpc } from '@/features/protected/academic/lib/run-rpc';
import type { AcademicResult } from '@/features/protected/academic/types';
import { attentionRpc } from '@/lib/api/grpc/attention';
import { YEAR_PATTERN } from '../data/attention-data';
import type { ExportFile } from '../types';

// The book of a year ('' for the current one) as CSV, in base64 for the browser download (AttentionService.ExportComplaints)
export const exportComplaintsAction = async (slug: string, year: string): Promise<AcademicResult<ExportFile>> =>
  YEAR_PATTERN.test(year)
    ? runRpc(
        slug,
        (token) => attentionRpc.export({ institutionSlug: slug, year: year ? Number(year) : 0 }, { token }),
        (d) => ({ fileName: d.fileName, base64: Buffer.from(d.content).toString('base64') }),
      )
    : notFound;
