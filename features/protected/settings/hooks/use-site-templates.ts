'use client';

import { useCallback, useEffect, useState } from 'react';
import { runAcademicAction } from '@/features/protected/academic/hooks/use-academic-form';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import { deleteSiteTemplateAction } from '../actions/delete-site-template';
import { getSiteTemplatesAction } from '../actions/get-site-templates';
import { saveSiteTemplateAction } from '../actions/save-site-template';
import type { InstitutionType } from '@/features/protected/dashboard/types';
import { initialOf } from './use-save-site';
import type { SiteTemplate, SiteTemplateDraft, SiteTemplateValues, SiteValues, UseSiteTemplatesResult } from '../types';

// The platform's own site templates. They load only while the panel is open (enabled), so a failure there (an API
// without templates yet) never touches the rest of the editor. values is the design being edited, saved on demand
export const useSiteTemplates = (enabled: boolean, values: SiteValues): UseSiteTemplatesResult => {
  const slug = useInstitutionSlug();
  const [templates, setTemplates] = useState<SiteTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    // Loading flags are set from the promise chain (not synchronously in the effect body)
    void Promise.resolve()
      .then(() => {
        if (active) setIsLoading(true);
        return getSiteTemplatesAction(slug);
      })
      .then((result) => {
        if (!active) return;
        if (result.ok) {
          setTemplates(result.data);
          setError(null);
        } else setError(result.message);
      })
      .catch(() => {
        if (active) setError('No se pudieron cargar las plantillas.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [enabled, slug, version]);

  const reload = useCallback((): void => setVersion((n) => n + 1), []);

  // Saves the current design (new, or over an existing one), puts it first in the list and returns it (null on failure)
  const save = async (draft: SiteTemplateDraft, id = ''): Promise<SiteTemplate | null> => {
    setBusyId(id);
    const result = await runAcademicAction(saveSiteTemplateAction(slug, draft, values, id));
    setBusyId(null);
    if (!result.ok) return null;
    setTemplates((list) => [result.data, ...list.filter((t) => t.id !== result.data.id)]);
    return result.data;
  };

  // Deletes one template and drops it from the list
  const remove = async (id: string): Promise<boolean> => {
    setBusyId(id);
    const result = await runAcademicAction(deleteSiteTemplateAction(slug, id));
    setBusyId(null);
    if (!result.ok) return false;
    setTemplates((list) => list.filter((t) => t.id !== id));
    return true;
  };

  return { templates, isLoading, error, reload, save, remove, busyId };
};

// The form values a template sets when applied: its design over the institution's own identity and contact, which
// stay as they are. Read through the same initializer as a stored site, so older templates get today's defaults
export const siteTemplateValuesOf = (template: SiteTemplate, type: InstitutionType): SiteTemplateValues | null => {
  if (!template.site) return null;
  const v = initialOf(template.site, type);
  return { primaryColor: v.primaryColor, accentColor: v.accentColor, heroBadge: v.heroBadge, heroTitle: v.heroTitle, heroSubtitle: v.heroSubtitle, highlights: v.highlights, hero: v.hero, sections: v.sections, design: v.design };
};
