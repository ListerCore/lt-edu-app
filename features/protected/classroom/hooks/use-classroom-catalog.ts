'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { groupBySubjectGroup, subjectGroupKey } from '@/features/protected/academic/data/subject-groups';
import { UUID_PATTERN } from '@/features/protected/academic/data/academic-data';
import { useWorkspace } from '@/features/protected/dashboard/hooks/use-workspace';
import { catalogPath } from '../data/classroom-data';
import type { CatalogPageState, OpenRoomSet, Room, RoomGroup } from '../types';
import { useGenerateRooms } from './use-generate-rooms';
import { useGetRooms } from './use-get-rooms';

const fold = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

const gradeTitle = (r: Room): string => (r.gradeName ? `${r.levelName} · ${r.gradeName}` : r.levelName);

// Aula virtual catalog: the period (the one in course by default), a search by area, grade or teacher, and the rooms
// grouped by cycle and grade in the order of the structure, and inside a grade by the group of their subject.
// The URL says the period and the group that is open
export const useClassroomCatalog = (): CatalogPageState => {
  const router = useRouter();
  const params = useSearchParams();
  const asked = params.get('period') ?? '';
  const periodId = UUID_PATTERN.test(asked) ? asked : '';
  const openLevel = params.get('level');
  const openGrade = params.get('grade');
  const openGroup = params.get('group');
  const [query, setQuery] = useState('');
  const remote = useGetRooms(periodId);
  const { generate, isGenerating } = useGenerateRooms(remote.reload);
  const { institutionType } = useWorkspace();
  const data = remote.data;

  const groups = useMemo((): RoomGroup[] => {
    const needle = fold(query.trim());
    const out: (Omit<RoomGroup, 'sets'> & { rooms: Room[] })[] = [];
    (data?.rooms ?? [])
      .filter((r: Room) => !needle || fold(`${r.subjectName} ${r.subjectGroup} ${r.gradeName} ${r.levelName} ${r.staffName}`).includes(needle))
      .forEach((r: Room): void => {
        const key = `${r.levelId}|${r.gradeId}`;
        const last = out.at(-1);
        if (last?.key === key) last.rooms.push(r);
        else out.push({ key, title: gradeTitle(r), levelId: r.levelId, gradeId: r.gradeId, rooms: [r] });
      });
    return out.map(({ rooms, ...grade }) => ({ ...grade, sets: groupBySubjectGroup(rooms, (r) => r.subjectGroup) }));
  }, [data, query]);
  // A link to a group that no longer has rooms falls back to the catalog
  const openSet = useMemo((): OpenRoomSet | null => {
    if (openGroup === null) return null;
    const rooms = (data?.rooms ?? []).filter((r) => r.levelId === openLevel && r.gradeId === openGrade && subjectGroupKey(r.subjectGroup) === subjectGroupKey(openGroup));
    return rooms.length > 0 ? { name: rooms[0].subjectGroup, gradeTitle: gradeTitle(rooms[0]), rooms } : null;
  }, [data, openLevel, openGrade, openGroup]);
  const groupKeys = useMemo(
    (): string[] =>
      groupBySubjectGroup(data?.rooms ?? [], (r) => r.subjectGroup)
        .map((g) => g.key)
        .filter(Boolean),
    [data],
  );

  return {
    ...remote,
    periodId: periodId || data?.periodId || '',
    setPeriodId: (id: string): void => router.replace(catalogPath(id)),
    query,
    setQuery,
    groups,
    openSet,
    toneOf: (key: string): number => groupKeys.indexOf(key),
    institutionKind: institutionType.toLowerCase(),
    total: data?.rooms.length ?? 0,
    drafts: data?.rooms.filter((r) => r.status === 'draft').length ?? 0,
    generate: (): void => generate(periodId || data?.periodId || ''),
    isGenerating,
  };
};
