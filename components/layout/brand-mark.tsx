'use client';

import Image from 'next/image';
import type { JSX } from 'react';
import { useSite } from '@/components/providers/site';
import { cloudinarySized } from '@/lib/brand';
import { cn } from '@/lib/utils';
import type { BrandMarkProps } from './types';

// The deployment's logo: the institution's (Configuración › Sitio web) or the platform's public/logo.png. Decorative
// because the brand name is always rendered next to it
export const BrandMark = ({ className }: BrandMarkProps): JSX.Element => {
  const logo = useSite().brand?.logoUrl;
  return <Image src={logo ? cloudinarySized(logo, 96) : '/logo.png'} alt="" aria-hidden="true" width={96} height={96} priority unoptimized className={cn('size-8 object-contain', className)} />;
};
