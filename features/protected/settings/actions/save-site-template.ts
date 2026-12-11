'use server';

import { runRpc } from '@/features/protected/academic/lib/run-rpc';
import { institutionRpc } from '@/lib/api/grpc/institution';
import { siteTemplatePayloadOf } from '../lib/site-template';
import type { AcademicResult, SiteTemplate, SiteTemplateDraft, SiteValues } from '../types';

// Saves the design being edited as a template (InstitutionService.SaveSiteTemplate): a new one without id, or rewrites
// that one. Nothing of the institution's own site changes; the API drops its name, contact and uploaded images too
export const saveSiteTemplateAction = async (slug: string, draft: SiteTemplateDraft, v: SiteValues, id = ''): Promise<AcademicResult<SiteTemplate>> =>
  runRpc(
    slug,
    (token) => institutionRpc.saveSiteTemplate({ institutionSlug: slug, template: { id, name: draft.name.trim(), description: draft.description.trim(), site: siteTemplatePayloadOf(v), updatedByName: '', updatedAt: '' } }, { token }),
    (d) => d.template,
    id ? 'Plantilla actualizada.' : 'Plantilla guardada.',
  );
