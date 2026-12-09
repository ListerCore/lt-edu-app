import type { CSSProperties, JSX } from 'react';
import { resolveSectionRadiusVars } from '@/lib/site-sections';
import type { SiteConfig, SiteOrderedKey } from '@/lib/types';
import { InstitutionContact } from './institution-contact';
import { InstitutionHero } from './institution-hero';
import { InstitutionHeroVivid } from './institution-hero-vivid';
import { InstitutionPlatform } from './institution-platform';
import { InstitutionBenefits, InstitutionEnrollment, InstitutionFaq, InstitutionModalities, InstitutionStructure, type BlockProps } from './institution-sections';

// Blocks of an institution's home that the design can reorder (the closing band always ends the page)
const institutionBlocks: Record<SiteOrderedKey, (props: BlockProps) => JSX.Element | null> = {
  platform: InstitutionPlatform,
  benefits: InstitutionBenefits,
  modalities: InstitutionModalities,
  structure: InstitutionStructure,
  enrollment: InstitutionEnrollment,
  faq: InstitutionFaq,
};

// Whether a block draws anything, so the backgrounds alternate only among the blocks actually on the page
const hasContent = (key: SiteOrderedKey, site: SiteConfig): boolean => {
  const brand = site.brand;
  if (!brand) return false;
  const s = brand.sections[key];
  if (!s.enabled) return false;
  // Part of the vivid look only: the other styles stay as they were
  if (key === 'platform' && brand.design.style !== 'vivid') return false;
  if (key === 'structure') return brand.levels.length > 0 || (brand.design.variants.structure === 'architecture' && s.items.length > 0);
  if (key === 'modalities') return Boolean(s.title.trim()) && brand.attentionModes.length > 0;
  return Boolean(s.title.trim()) && s.items.length > 0;
};

// Home of an institution with its own site: its cover, the blocks it keeps on in the order and style the platform
// picked, and its closing band. Synchronous and prop-driven, so the public home (server) and the panel's live
// preview (client, unsaved form) draw exactly the same page
export const InstitutionHome = ({ site }: { site: SiteConfig }): JSX.Element | null => {
  if (!site.brand) return null;
  const blocks = site.brand.design.order.filter((key) => hasContent(key, site));
  return (
    <div data-site-style={site.brand.design.style} style={resolveSectionRadiusVars(site.brand.design.sectionRadius) as CSSProperties | undefined}>
      {site.brand.design.style === 'vivid' ? <InstitutionHeroVivid site={site} /> : <InstitutionHero site={site} />}
      {blocks.map((key, i): JSX.Element => {
        const Block = institutionBlocks[key];
        return <Block key={key} site={site} alt={i % 2 === 1} />;
      })}
      <InstitutionContact site={site} />
    </div>
  );
};
