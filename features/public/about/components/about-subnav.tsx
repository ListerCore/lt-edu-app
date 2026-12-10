'use client';

import { useEffect, useState, type JSX } from 'react';
import { cn } from '@/lib/utils';
import type { AboutSubnavProps } from '../types';

// Look of each button tone; gold is a warm accent for invitations (Sé socio…)
const TONE_CLASS: Record<AboutSubnavProps['actions'][number]['tone'], string> = {
  primary: 'site-btn-primary border-transparent bg-brand-solid text-white hover:bg-brand-solid-hover',
  secondary: 'site-btn-secondary border-brand/25 bg-brand-soft text-brand hover:bg-brand-soft/70',
  gold: 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300',
};

// Sticky bar of in-page links under the /about cover; marks the block being read and scrolls the bar to keep it visible
export const AboutSubnav = ({ links, actions }: AboutSubnavProps): JSX.Element => {
  const [active, setActive] = useState(links[0]?.id ?? '');

  // The block being read is the last one whose top has passed under the header and this bar
  useEffect((): (() => void) => {
    let frame = 0;
    const update = (): void => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame((): void => {
        const passed = links.filter(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= 180);
        setActive(passed.at(-1)?.id ?? links[0]?.id ?? '');
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return (): void => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [links]);

  return (
    <nav aria-label="Secciones de Nosotros" className="sticky z-40 border-y border-border bg-background/90 backdrop-blur-md" style={{ top: 'calc(var(--announcement-above-sticky, 0px) + 4rem)' }}>
      <div className="mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-4 py-2 md:px-8 [scrollbar-width:none]">
        {links.map(({ id, label }) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={active === id ? 'location' : undefined}
            className={cn('shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors', active === id ? 'bg-brand-soft text-brand' : 'text-muted-foreground hover:text-foreground')}
          >
            {label}
          </a>
        ))}
        {actions.length > 0 && <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-border" />}
        {actions.map(({ label, href, tone }) => (
          <a key={label + href} href={href} className={cn('shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors', TONE_CLASS[tone])} {...(href.startsWith('https://') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            {label}
          </a>
        ))}
      </div>
    </nav>
  );
};
