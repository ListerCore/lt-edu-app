import type { JSX } from 'react';
import { gradientMarkClasses } from '@/lib/gradient-text';
import { parseHighlightedText } from '@/lib/highlight-text';
import { cn } from '@/lib/utils';

// How a *marked* run looks, by where the text sits:
// - gradient: the brand gradient, for large titles (h1/h2)
// - brand: the brand color in semibold, readable at body sizes (paragraphs, answers, cards, subtitles) in both schemes
// - inverted: on a band already in the brand colors (closing band, featured card, announcement bar), where brand on
//   brand would vanish: the text's own color, semibold and underlined
export type HighlightVariant = 'gradient' | 'brand' | 'inverted';

// What lies behind the text, for the $$gradient$$ letters: auto follows the light/dark scheme; dark forces the bright
// stops (brand bands, photos under a dark wash), where the dark stops of the light scheme would not read
export type HighlightSurface = 'auto' | 'dark';

const variantClass: Record<HighlightVariant, string> = {
  gradient: 'text-gradient',
  brand: 'font-semibold text-brand',
  inverted: 'font-semibold text-current underline decoration-current/50 decoration-2 underline-offset-4',
};

interface HighlightedProps {
  text: string;
  variant?: HighlightVariant;
  // Extra classes for the marked runs (added to the variant's)
  className?: string;
  // Replaces the variant's classes altogether (the covers pick their own colors on photos and dark washes)
  markClassName?: string;
  // Background behind the $$gradient$$ letters; inverted texts sit on brand bands, so they default to dark
  surface?: HighlightSurface;
}

// A text whose words between *asterisks* take the brand colors and between $$dollars$$ a gradient (Configuración ›
// Sitio web); without marks it is the plain text. Only React nodes, never raw HTML, and only inline spans, so the
// parent's whitespace-pre-line keeps the line breaks of multiline texts
export const Highlighted = ({ text, variant = 'gradient', className, markClassName, surface }: HighlightedProps): JSX.Element => {
  const runs = parseHighlightedText(text);
  // Nothing marked: the bare text, exactly as before
  if (!runs.some(({ marked }) => marked)) return <>{text}</>;
  const mark = markClassName ?? cn(variantClass[variant], className);
  const behind: HighlightSurface = surface ?? (variant === 'inverted' ? 'dark' : 'auto');
  return (
    <>
      {runs.map(({ text: run, marked, gradient }, i) =>
        gradient ? (
          // Classes only: the look (and the site-wide defaults for what the mark leaves out) comes from
          // gradientMarksCss, injected with the brand theme (lib/brand.ts)
          <span key={i} className={gradientMarkClasses(gradient, behind === 'dark')}>
            {run}
          </span>
        ) : marked ? (
          <span key={i} className={mark}>
            {run}
          </span>
        ) : (
          <span key={i}>{run}</span>
        ),
      )}
    </>
  );
};
