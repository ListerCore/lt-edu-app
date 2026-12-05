'use client';

import Image from 'next/image';
import type { JSX } from 'react';
import { useSite } from '@/components/providers/site';
import { cloudinarySized } from '@/lib/brand';
import { cn } from '@/lib/utils';
import type { BrandWatermarkProps } from './types';

// Faint mark behind a screen's content: the institution's logo, or the ListerCore Edu mascot (public/watermark.png).
// The parent must be `relative isolate`; the mark stays centered in view while the content scrolls, and never takes
// clicks or reaches screen readers. The mascot is inverted in the dark scheme; a colored logo is not
export const BrandWatermark = ({ className }: BrandWatermarkProps): JSX.Element => {
  const logo = useSite().brand?.logoUrl;
  return (
    <div aria-hidden="true" className={cn('pointer-events-none absolute inset-0 -z-1 overflow-hidden', className)}>
      <div className="sticky top-0 flex h-svh items-center justify-center">
        {logo ? (
          <Image src={cloudinarySized(logo, 640)} alt="" width={640} height={640} unoptimized className="w-[min(70%,26rem)] opacity-[0.06] grayscale select-none dark:opacity-[0.07]" />
        ) : (
          <Image src="/watermark.png" alt="" width={640} height={620} unoptimized className="w-[min(70%,26rem)] opacity-[0.06] select-none dark:opacity-[0.08] dark:invert" />
        )}
      </div>
    </div>
  );
};
