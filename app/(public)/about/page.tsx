import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { JSX } from 'react';
import { AboutPage } from '@/features/public/about/components/about-page';
import { getSite } from '@/lib/site-server';

// Title and description from the institution's own "Nosotros" cover
export const generateMetadata = async (): Promise<Metadata> => {
  const site = await getSite();
  const about = site.brand?.design.about;
  return {
    title: about?.navLabel || 'Nosotros',
    description: about?.subtitle || site.description,
    alternates: { canonical: '/about' },
  };
};

// /about: the "Nosotros" page the platform builds in Configuración › Sitio web › Nosotros; 404 while it is off
const Page = async (): Promise<JSX.Element> => {
  const site = await getSite();
  const about = site.brand?.design.about;
  if (!about?.enabled) notFound();
  return <AboutPage site={site} page={about} />;
};

export default Page;
