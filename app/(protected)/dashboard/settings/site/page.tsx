import type { Metadata } from 'next';
import type { JSX } from 'react';
import { ModuleGuard } from '@/features/protected/dashboard/components/module-guard';
import { SitePage } from '@/features/protected/settings/components/site-page';
import { siteInstitution } from '@/lib/site-institution';

export const metadata: Metadata = { title: 'Sitio web y marca' };

// Name, logo, colors, contact and cover of the institution's own site; the API checks the role on every call too
const Page = (): JSX.Element => (
  <ModuleGuard module="institution">
    <SitePage publicInstitution={siteInstitution()} />
  </ModuleGuard>
);

export default Page;
