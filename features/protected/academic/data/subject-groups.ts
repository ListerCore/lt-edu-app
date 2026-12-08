import { BookOpen, FlaskConical, Shapes } from 'lucide';
import type { SubjectGroup } from '../types';

// How each kind of institution calls the group of a subject. The groups themselves are free text of each plan.
// Institutes are left out: their units are already organized by formative module
export const subjectGroupNoun: Record<string, { label: string; example: string; rest: string }> = {
  ebr: { label: 'Grupo de áreas', example: 'Ej.: Letras', rest: 'Otras áreas' },
  eba: { label: 'Campo del conocimiento', example: 'Ej.: Ciencias', rest: 'Otras áreas' },
  ebe: { label: 'Grupo de áreas', example: 'Ej.: Talleres', rest: 'Otras áreas' },
  cepre: { label: 'Grupo de cursos', example: 'Ej.: Letras', rest: 'Otros cursos' },
};

// Colors by order of the group, never by its name: the first one takes the institution's brand
const tones = [
  'bg-brand-soft text-brand',
  'bg-amber-500/15 text-amber-800 dark:text-amber-300',
  'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300',
  'bg-violet-500/15 text-violet-800 dark:text-violet-300',
  'bg-rose-500/15 text-rose-800 dark:text-rose-300',
];

// tone is the order of the group in its plan; -1 is the neutral one of the subjects without a group
export const subjectGroupTone = (tone: number): string => (tone < 0 ? 'bg-secondary text-muted-foreground' : tones[tone % tones.length]);

// Same group whatever the capitals, accents or spaces it was typed with
export const subjectGroupKey = (name: string): string =>
  name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase();

// Decorative only: any other name gets the neutral icon
export const subjectGroupIcon = (name: string): typeof Shapes => {
  const key = subjectGroupKey(name);
  if (/humanidad|letras|comunicacion/.test(key)) return BookOpen;
  return /ciencia/.test(key) ? FlaskConical : Shapes;
};

// Splits a list into its groups, in order of appearance and with the ungrouped ones last. Without any group it
// returns a single unnamed one, which is drawn without a heading
export const groupBySubjectGroup = <T>(list: T[], nameOf: (item: T) => string): SubjectGroup<T>[] => {
  const groups = new Map<string, SubjectGroup<T>>();
  list.forEach((item): void => {
    const name = nameOf(item).trim();
    const key = subjectGroupKey(name);
    const group = groups.get(key);
    if (group) group.items.push(item);
    else groups.set(key, { key, name, items: [item] });
  });
  const all = [...groups.values()];
  return [...all.filter((g) => g.key), ...all.filter((g) => !g.key)];
};
