import type { JSX } from 'react';
import { getSite } from '@/lib/site-server';
import { InstitutionHome } from './institution-home';
import { LandingContact } from './landing-contact';
import { LandingHero } from './landing-hero';
import { LandingInstitutions } from './landing-institutions';
import { LandingModules } from './landing-modules';
import { LandingRoles } from './landing-roles';
import { LandingSecurity } from './landing-security';

// Home. The platform's own deployment presents the management platform (sections match the navbar anchors #modules,
// #roles, #institutions, #security); an institution with its own site (Configuración › Sitio web) shows its own home
// (InstitutionHome, also drawn by the panel's live preview)
export const LandingPage = async (): Promise<JSX.Element> => {
  const site = await getSite();
  if (site.brand) return <InstitutionHome site={site} />;
  return (
    <>
      <LandingHero />
      <LandingModules />
      <LandingRoles />
      <LandingInstitutions />
      <LandingSecurity />
      <LandingContact />
    </>
  );
};
