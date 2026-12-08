'use client';

import { useAcademicData } from '@/features/protected/academic/hooks/use-academic-data';
import { useInstitutionSlug } from '@/features/protected/academic/hooks/use-institution-slug';
import { getTeachersAction } from '../actions/get-teachers';
import type { Room, TeacherOption } from '../types';

// Choices for the teacher in charge of a room. The current one is always there, even while loading or if no longer active
export const useTeacherOptions = (room: Room): TeacherOption[] => {
  const slug = useInstitutionSlug();
  const { data } = useAcademicData(`teachers:${slug}`, () => getTeachersAction(slug));
  const teachers = data ?? [];
  const current = room.staffId && !teachers.some((t) => t.value === room.staffId) ? [{ value: room.staffId, label: room.staffName }] : [];
  return [{ value: '', label: 'Sin docente asignado' }, ...current, ...teachers];
};
