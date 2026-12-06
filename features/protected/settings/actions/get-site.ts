'use server';

import { runRpc } from '@/features/protected/academic/lib/run-rpc';
import { institutionRpc } from '@/lib/api/grpc/institution';
import type { AcademicResult, SiteData } from '../types';

// Public site and brand of the institution and whether this user may edit them (InstitutionService.GetSite)
export const getSiteAction = async (slug: string): Promise<AcademicResult<SiteData>> =>
  runRpc(
    slug,
    (token) => institutionRpc.site({ institutionSlug: slug }, { token }),
    (d) => (d.site ? { site: d.site, canEdit: d.canEdit, canDesign: d.canDesign } : undefined),
  );
