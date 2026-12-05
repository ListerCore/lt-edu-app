'use client';

import { useAcademicData } from '@/features/protected/academic/hooks/use-academic-data';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import { isInstitutionEvent } from '@/hooks/use-live';
import { getSiteAction } from '../actions/get-site';
import type { RemoteState, SiteData } from '../types';

// Site of the workspace institution; refetches when someone saves it (live)
export const useGetSite = (): RemoteState<SiteData> => {
  const slug = useInstitutionSlug();
  return useAcademicData(`site:${slug}`, () => getSiteAction(slug), isInstitutionEvent);
};
