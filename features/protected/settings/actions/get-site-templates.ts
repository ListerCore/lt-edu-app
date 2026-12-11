'use server';

import { runRpc } from '@/features/protected/academic/lib/run-rpc';
import { institutionRpc } from '@/lib/api/grpc/institution';
import type { AcademicResult, SiteTemplate } from '../types';

// The platform's own site templates, most recently changed first (InstitutionService.ListSiteTemplates; superadmin only)
export const getSiteTemplatesAction = async (slug: string): Promise<AcademicResult<SiteTemplate[]>> =>
  runRpc(
    slug,
    (token) => institutionRpc.siteTemplates({ institutionSlug: slug }, { token }),
    (d) => d.templates,
  );
