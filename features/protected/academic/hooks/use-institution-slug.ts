'use client';

import { useWorkspace } from '@/features/protected/dashboard/hooks/use-workspace';

// Institution the academic pages work on: the session's own institution, or the one the superadmin previews (the API
// answers with the person's own institution when they hold a role there)
export const useInstitutionSlug = (): string => useWorkspace().institutionSlug;
