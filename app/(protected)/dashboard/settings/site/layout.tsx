import type { JSX, ReactNode } from 'react';
import { ModuleGuard } from '@/features/protected/dashboard/components/module-guard';
import { SitePage } from '@/features/protected/settings/components/site-page';
import { siteInstitution } from '@/lib/site-institution';

// Name, logo, colors, contact and cover of the institution's own site; the API checks the role on every call too.
// The editor lives in this layout so moving between its pages (/site, /site/identity…) keeps unsaved changes;
// the pages below only name the route (title) and render nothing
const Layout = ({ children }: { children: ReactNode }): JSX.Element => (
  <ModuleGuard module="institution">
    <SitePage publicInstitution={siteInstitution()} />
    {children}
  </ModuleGuard>
);

export default Layout;
