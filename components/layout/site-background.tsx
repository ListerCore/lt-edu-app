'use client';

import { useId, type JSX } from 'react';
import { useSite } from '@/components/providers/site';
import type { SiteBackgroundStyle } from '@/lib/types';

// Visual backdrop shared by the public site layout and the admin live preview
export const SiteBackdropVisual = ({ variant, mode = 'page' }: { variant: SiteBackgroundStyle; mode?: 'page' | 'preview' }): JSX.Element | null => {
  const pid = useId();
  if (variant === 'none') return null;

  const isPreview = mode === 'preview';
  const wrapClass = isPreview ? 'pointer-events-none absolute inset-0 overflow-hidden' : 'pointer-events-none fixed inset-x-0 top-0 -z-1 h-144';
  const svgClass = isPreview
    ? 'pointer-events-none absolute inset-0 h-full w-full text-foreground/[0.08] mask-[radial-gradient(ellipse_90%_80%_at_50%_0%,#000_40%,transparent_100%)]'
    : 'pointer-events-none absolute inset-x-0 top-0 -z-1 h-[min(100svh,64rem)] w-full text-foreground/[0.07] mask-[radial-gradient(ellipse_90%_75%_at_50%_0%,#000_35%,transparent_100%)]';

  if (variant === 'glow') {
    return (
      <div aria-hidden="true" className={isPreview ? 'pointer-events-none absolute inset-0 overflow-hidden' : 'pointer-events-none fixed inset-x-0 top-0 -z-1 h-160'}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_20%_0%,var(--brand-soft),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_50%_at_85%_15%,color-mix(in_oklab,var(--brand-accent)_16%,transparent),transparent_70%)]" />
      </div>
    );
  }

  if (variant === 'dots') {
    return (
      <>
        <div aria-hidden="true" className={cnWashClass(isPreview)} />
        <svg aria-hidden="true" className={svgClass}>
          <defs>
            <pattern id={`${pid}-dots`} width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.25" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${pid}-dots)`} />
        </svg>
      </>
    );
  }

  if (variant === 'mesh') {
    return (
      <>
        <div aria-hidden="true" className={isPreview ? 'pointer-events-none absolute inset-0 overflow-hidden' : 'pointer-events-none fixed inset-x-0 top-0 -z-1 h-160'}>
          <div className="absolute inset-0 bg-[linear-gradient(125deg,var(--brand-soft)_0%,transparent_48%,color-mix(in_oklab,var(--brand-accent)_14%,transparent)_88%)]" />
        </div>
        <svg aria-hidden="true" className={svgClass}>
          <defs>
            <pattern id={`${pid}-mesh`} width="72" height="72" patternUnits="userSpaceOnUse">
              <path d="M0 72L72 0M-18 18L18 -18M54 90L90 54" fill="none" stroke="currentColor" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${pid}-mesh)`} />
        </svg>
      </>
    );
  }

  // Default: technical blueprint grid
  return (
    <>
      <div aria-hidden="true" className={wrapClass}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,var(--brand-soft),transparent_70%)]" />
      </div>
      <svg aria-hidden="true" className={svgClass}>
        <defs>
          <pattern id={`${pid}-grid`} width="56" height="56" patternUnits="userSpaceOnUse">
            <path d="M56 0H0V56" fill="none" stroke="currentColor" strokeWidth="1" />
            <path d="M-4 0h8M0-4v8" stroke="currentColor" strokeWidth="1.5" className="text-brand/40" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${pid}-grid)`} />
      </svg>
    </>
  );
};

const cnWashClass = (isPreview: boolean): string =>
  isPreview
    ? 'pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,var(--brand-soft),transparent_70%)]'
    : 'pointer-events-none fixed inset-x-0 top-0 -z-1 h-144 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,var(--brand-soft),transparent_70%)]';

// Page backdrop: reads the active tenant's background variant (defaults to technical grid)
export const SiteBackground = (): JSX.Element | null => {
  const site = useSite();
  const variant = (site.brand?.design.variants.background as SiteBackgroundStyle | undefined) ?? 'grid';
  return <SiteBackdropVisual variant={variant} mode="page" />;
};
