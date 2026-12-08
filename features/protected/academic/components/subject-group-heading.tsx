import type { JSX } from 'react';
import { MorphIcon } from '@/components/ui/morph-icon';
import { cn } from '@/lib/utils';
import { subjectGroupIcon, subjectGroupNoun, subjectGroupTone } from '../data/subject-groups';
import type { SubjectGroupHeadingProps } from '../types';

// Band that opens a group of areas or courses; tone -1 is the neutral one of the subjects without a group
export const SubjectGroupHeading = ({ kind, name, tone }: SubjectGroupHeadingProps): JSX.Element => {
  const noun = subjectGroupNoun[kind] ?? subjectGroupNoun.ebr;
  return (
    <h3 className={cn('flex items-center gap-2.5 rounded-lg px-4 py-2.5 text-sm', subjectGroupTone(tone))}>
      <MorphIcon icon={subjectGroupIcon(name)} size={18} />
      <span>
        {name && kind === 'eba' && `${noun.label}: `}
        <strong className="font-semibold">{name || noun.rest}</strong>
      </span>
    </h3>
  );
};
