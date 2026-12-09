'use server';

import { cookies } from 'next/headers';
import { SLUG_PATTERN } from '@/features/protected/academic/data/academic-data';
import { notFound, signedOut } from '@/features/protected/academic/lib/run-rpc';
import type { AcademicResult } from '@/features/protected/academic/types';
import { academicRpc } from '@/lib/api/grpc/academic';
import { curriculumRpc } from '@/lib/api/grpc/curriculum';
import { institutionRpc } from '@/lib/api/grpc/institution';
import { SESSION_COOKIE } from '@/lib/auth/cookies';
import { institutionTypeOf } from '@/lib/site-sections';
import {
  buildAcademicArchitectureFromSystem,
  serializeAcademicArchitecture,
} from '@/lib/site-structure-architecture';
import type { SiteSectionItem } from '@/lib/types';

export interface AcademicArchitectureSourceResult {
  items: SiteSectionItem[];
  summary: string;
}

// Reads the institution's live academic structure, periods, active study plans and modules from lt-edu-api
// and builds a ready-to-edit hierarchical architecture diagram for sections.structure.
export const getAcademicArchitectureSourceAction = async (
  slug: string,
): Promise<AcademicResult<AcademicArchitectureSourceResult>> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return signedOut;
  if (!slug || !SLUG_PATTERN.test(slug)) return notFound;

  const [structureRes, periodsRes, curriculaRes, modulesRes] = await Promise.all([
    academicRpc.getStructure({ institutionSlug: slug }, { token }),
    academicRpc.listPeriods({ institutionSlug: slug }, { token }),
    curriculumRpc.list({ institutionSlug: slug }, { token }),
    institutionRpc.modules({ institutionSlug: slug }, { token }),
  ]);

  if (!structureRes.ok) {
    return {
      ok: false,
      message: structureRes.error.message,
      ...(structureRes.error.fields && { fields: structureRes.error.fields }),
    };
  }

  const institutionType = institutionTypeOf(structureRes.data.context?.institutionKind ?? 'ebr');
  const activeLevels = structureRes.data.levels.filter((l) => l.isActive);
  const levelIds = new Set(activeLevels.map((l) => l.id));

  const periods = periodsRes.ok
    ? periodsRes.data.periods.map((p) => ({
        name: p.name,
        status: p.status,
        startsOn: p.startsOn,
        endsOn: p.endsOn,
      }))
    : [];

  // Pick at most one plan per active level (preferring active over draft)
  const pickedPlansByLevel = new Map<string, string>();
  if (curriculaRes.ok) {
    const sorted = [...curriculaRes.data.curricula]
      .filter((c) => levelIds.has(c.levelId) && c.status !== 'archived')
      .sort((a, b) => (a.status === 'active' ? -1 : 1) - (b.status === 'active' ? -1 : 1));
    for (const c of sorted) {
      if (!pickedPlansByLevel.has(c.levelId)) {
        pickedPlansByLevel.set(c.levelId, c.id);
      }
    }
  }

  const planDetails = await Promise.all(
    [...pickedPlansByLevel.values()].map((id) => curriculumRpc.get({ institutionSlug: slug, id }, { token })),
  );

  const seenSubjectKeys = new Set<string>();
  const subjects: Array<{ code: string; name: string; kind: string; groupName: string; moduleId: string }> = [];
  const modules: Array<{ id: string; name: string }> = [];

  for (const res of planDetails) {
    if (!res.ok || !res.data.curriculum) continue;
    for (const m of res.data.curriculum.modules) {
      modules.push({ id: m.id, name: m.name });
    }
    for (const s of res.data.curriculum.subjects) {
      const dedupKey = (s.code || s.name).trim().toLowerCase();
      if (!dedupKey || seenSubjectKeys.has(dedupKey)) continue;
      seenSubjectKeys.add(dedupKey);
      subjects.push({
        code: s.code,
        name: s.name,
        kind: s.kind,
        groupName: s.groupName,
        moduleId: s.moduleId,
      });
    }
  }

  const classroomEnabled = modulesRes.ok
    ? (modulesRes.data.modules.find((m) => m.key === 'classroom')?.enabled ?? true)
    : true;

  const model = buildAcademicArchitectureFromSystem({
    institutionType,
    institutionName: structureRes.data.context?.institutionName,
    levels: activeLevels.map((l) => ({
      code: l.code,
      name: l.name,
      description: l.description,
      grades: l.grades.map((g) => g.name),
    })),
    periods,
    subjects,
    modules,
    classroomEnabled,
  });

  const items = serializeAcademicArchitecture(model);
  const summaryParts = [
    `${activeLevels.length} ${activeLevels.length === 1 ? 'nivel/ciclo activo' : 'niveles/ciclos activos'}`,
    `${model.periods.length} ${model.periods.length === 1 ? 'periodo' : 'periodos'}`,
    `${subjects.length > 0 ? subjects.length : model.fields.reduce((acc, f) => acc + f.areas.length, 0)} áreas curriculares`,
  ];

  return {
    ok: true,
    data: {
      items,
      summary: `Estructura generada con datos del sistema: ${summaryParts.join(', ')}.`,
    },
  };
};
