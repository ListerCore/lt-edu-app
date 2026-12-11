'use server';

import { runRpc } from '@/features/protected/academic/lib/run-rpc';
import { institutionRpc } from '@/lib/api/grpc/institution';
import type { AcademicResult } from '../types';

// Deletes a template (InstitutionService.DeleteSiteTemplate); sites that applied it keep their design
export const deleteSiteTemplateAction = async (slug: string, id: string): Promise<AcademicResult<null>> =>
  runRpc(
    slug,
    (token) => institutionRpc.deleteSiteTemplate({ institutionSlug: slug, id }, { token }),
    () => null,
    'Plantilla eliminada.',
  );
