'use client';

import { useState, type JSX } from 'react';
import { Plus } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import { cn } from '@/lib/utils';
import { SocialLinks } from './social-links';
import type { SocialDockProps } from './types';

// Floating column of social links, bottom right, above the WhatsApp button when there is one (raised). On phones it
// stays folded behind a "+" so it never covers the page
export const SocialDock = ({ links, raised }: SocialDockProps): JSX.Element => {
  const [open, setOpen] = useState<boolean>(false);
  return (
    <div className={cn('pointer-events-none fixed right-4 z-40 flex w-14 flex-col items-center gap-2.5 md:right-6 print:hidden', raised ? 'bottom-[calc(max(1rem,env(safe-area-inset-bottom))+4.125rem)] md:bottom-[5.625rem]' : 'bottom-[max(1rem,env(safe-area-inset-bottom))] md:bottom-6')}>
      <SocialLinks id="social-dock" links={links} className={cn('pointer-events-auto flex-col md:flex', open ? 'flex' : 'hidden')} />
      <button type="button" onClick={(): void => setOpen((v) => !v)} aria-expanded={open} aria-controls="social-dock" aria-label={open ? 'Ocultar redes sociales' : 'Ver redes sociales'} className="pointer-events-auto flex size-11 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-lg focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none md:hidden">
        <MorphIcon icon={Plus} size={20} className={cn('transition-transform motion-reduce:transition-none', open && 'rotate-45')} />
      </button>
    </div>
  );
};
