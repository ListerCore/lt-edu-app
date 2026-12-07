import Image from 'next/image';
import type { JSX } from 'react';
import { cn } from '@/lib/utils';
import type { SocialLinksProps } from './types';

// Round links to the institution's social profiles; the list's direction and visibility come from className. The
// circles are dark in both themes, so every network's icon (TikTok's is white) reads on them
export const SocialLinks = ({ id, links, className }: SocialLinksProps): JSX.Element => (
  <ul id={id} aria-label="Redes sociales" className={cn('gap-2.5', className)}>
    {links.map(({ label, icon, url }): JSX.Element => (
      <li key={label}>
        <a href={url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className="flex size-11 items-center justify-center rounded-full border border-white/15 bg-neutral-950 shadow-lg transition-transform hover:scale-105 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:scale-100">
          <Image src={icon} alt="" width={20} height={20} unoptimized className="size-5 object-contain" />
        </a>
      </li>
    ))}
  </ul>
);
