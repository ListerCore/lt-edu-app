import type { JSX } from 'react';
import { getSite } from '@/lib/site-server';
import { InstitutionContact } from './institution-contact';
import { InstitutionHero } from './institution-hero';
import { InstitutionBenefits, InstitutionEnrollment, InstitutionFaq, InstitutionModalities, InstitutionStructure } from './institution-sections';
import { LandingContact } from './landing-contact';
import { LandingHero } from './landing-hero';
import { LandingInstitutions } from './landing-institutions';
import { LandingModules } from './landing-modules';
import { LandingRoles } from './landing-roles';
import { LandingSecurity } from './landing-security';

// Home. The platform's own deployment presents the management platform (sections match the navbar anchors #modules,
// #roles, #institutions, #security); an institution with its own site (Configuración › Sitio web) shows its cover, the
// blocks it keeps on (benefits, forms of attention, structure, enrollment, questions) and its closing band instead
export const LandingPage = async (): Promise<JSX.Element> => {
  const site = await getSite();
  if (site.brand) {
    return (
      <>
        <InstitutionHero site={site} />
        <InstitutionBenefits site={site} />
        <InstitutionModalities site={site} />
        <InstitutionStructure site={site} />
        <InstitutionEnrollment site={site} />
        <InstitutionFaq site={site} />
        <InstitutionContact site={site} />
      </>
    );
  }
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
