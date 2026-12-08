'use client';

import Link from 'next/link';
import type { JSX } from 'react';
import { ArrowRight } from 'lucide';
import { MorphIcon } from '@/components/ui/morph-icon';
import { lower, subjectNoun } from '@/features/protected/academic/data/academic-data';
import { subjectGroupIcon, subjectGroupNoun, subjectGroupTone } from '@/features/protected/academic/data/subject-groups';
import { cn } from '@/lib/utils';
import type { SubjectGroupCardProps } from '../types';

// A group of subjects inside a grade (a campo del conocimiento in a CEBA): it opens the rooms of its subjects
export const SubjectGroupCard = ({ kind, name, tone, rooms, href }: SubjectGroupCardProps): JSX.Element => {
  const group = subjectGroupNoun[kind] ?? subjectGroupNoun.ebr;
  const noun = subjectNoun[kind] ?? subjectNoun.ebr;
  return (
    <Link href={href} className="group flex items-center gap-4 rounded-xl border border-border bg-background p-5 transition-colors hover:border-brand">
      <span className={cn('flex size-14 shrink-0 items-center justify-center rounded-xl', subjectGroupTone(tone))} aria-hidden="true">
        <MorphIcon icon={subjectGroupIcon(name)} size={26} />
      </span>
      <span className="min-w-0 flex-1">
        {name && <span className="block text-xs text-muted-foreground">{group.label}</span>}
        <span className="block text-lg font-semibold text-foreground group-hover:text-brand">{name || group.rest}</span>
        <span className="mt-0.5 block text-xs text-muted-foreground">
          {rooms} {lower(rooms === 1 ? noun.one : noun.many)}
        </span>
      </span>
      <MorphIcon icon={ArrowRight} size={18} className="shrink-0 text-muted-foreground group-hover:text-brand" />
    </Link>
  );
};
