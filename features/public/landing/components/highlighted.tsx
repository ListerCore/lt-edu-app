import type { JSX } from 'react';
import { highlightRuns } from '@/lib/site-sections';

// A title whose words between *asterisks* take the brand gradient (Configuración › Sitio web); without asterisks it
// is the plain text. markClassName replaces the gradient where it would not read (a band already in the brand colors)
export const Highlighted = ({ text, markClassName = 'text-gradient' }: { text: string; markClassName?: string }): JSX.Element => (
  <>
    {highlightRuns(text).map(({ text: run, marked }, i) =>
      marked ? (
        <span key={i} className={markClassName}>
          {run}
        </span>
      ) : (
        <span key={i}>{run}</span>
      ),
    )}
  </>
);
