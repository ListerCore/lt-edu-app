import type { JSX } from 'react';
import type { SiteConfig } from '@/lib/types';
import { InstitutionHeroCover } from './institution-hero-cover';
import { InstitutionHeroSplit } from './institution-hero-split';

// Cover of an institution's own home: the layout the platform picked in Configuración › Sitio web › Diseño del sitio
// (design.variants.hero). Sites saved before the choice existed, and any unknown value, keep the full-screen cover
export const InstitutionHero = ({ site }: { site: SiteConfig }): JSX.Element =>
  site.brand?.design.variants.hero === 'split_showcase' ? <InstitutionHeroSplit site={site} /> : <InstitutionHeroCover site={site} />;
