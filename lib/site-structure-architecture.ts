import type { InstitutionType } from '@/features/protected/dashboard/types';
import type { SiteConfig, SiteSectionItem } from './types';

// Pure model, serializer and system-data generator for the hierarchical "Arquitectura académica" structure variant.
// Stored inside sections.structure.items using deterministic item keys (no schema migration required).

export type StructureFieldKind = 'field_science' | 'field_humanities' | 'field_general';
export type StructureComponentKind =
  | 'component_material'
  | 'component_book'
  | 'component_eval'
  | 'component_forum'
  | 'component_video'
  | 'component_live';

export const STRUCTURE_FIELD_KINDS: Array<{ key: StructureFieldKind; label: string }> = [
  { key: 'field_science', label: 'Ciencias / Tecnología' },
  { key: 'field_humanities', label: 'Humanidades / Letras' },
  { key: 'field_general', label: 'General / Módulo' },
];

export const STRUCTURE_COMPONENT_KINDS: Array<{ key: StructureComponentKind; label: string }> = [
  { key: 'component_material', label: 'Material educativo (fichas)' },
  { key: 'component_book', label: 'Material complementario (libro)' },
  { key: 'component_eval', label: 'Evaluaciones y actividades' },
  { key: 'component_forum', label: 'Foros e intercambio' },
  { key: 'component_video', label: 'Recursos digitales / videos' },
  { key: 'component_live', label: 'Sesiones en vivo' },
];

export const STRUCTURE_ITEM_KEYS = new Set<string>([
  'root',
  'period',
  'curriculum_heading',
  'field_science',
  'field_humanities',
  'field_general',
  'unit_heading',
  'unit_box',
  'components_heading',
  'component_material',
  'component_book',
  'component_eval',
  'component_forum',
  'component_video',
  'component_live',
]);

export interface AcademicArchitecturePeriod {
  title: string;
  subtitle: string;
  grades: string[];
}

export interface AcademicArchitectureField {
  kind: StructureFieldKind;
  title: string;
  areas: string[];
}

export interface AcademicArchitectureComponent {
  kind: StructureComponentKind;
  title: string;
  detail: string;
}

export interface AcademicArchitectureModel {
  rootTitle: string;
  rootSubtitle: string;
  periods: AcademicArchitecturePeriod[];
  curriculumHeading: string;
  fields: AcademicArchitectureField[];
  showUnits: boolean;
  unitHeading: string;
  unitTitle: string;
  unitSubtitle: string;
  componentsHeading: string;
  components: AcademicArchitectureComponent[];
}

export interface SystemAcademicArchitectureInput {
  institutionType: InstitutionType;
  institutionName?: string;
  levels: Array<{ code?: string; name: string; description?: string; grades: string[] }>;
  periods?: Array<{ name: string; status?: string; startsOn?: string; endsOn?: string }>;
  subjects?: Array<{ code?: string; name: string; kind?: string; groupName?: string; moduleId?: string }>;
  modules?: Array<{ id: string; name: string }>;
  classroomEnabled?: boolean;
  referenceYear?: number;
}

const MAX_ITEM_TITLE = 100;
const MAX_ITEM_TEXT = 500;
const MAX_TOTAL_ITEMS = 24;

const clampText = (value: string, max: number): string => {
  const trimmed = value.trim();
  return trimmed.length > max ? trimmed.slice(0, max).trimEnd() : trimmed;
};

const joinLinesWithinLimit = (lines: string[], max = MAX_ITEM_TEXT): string => {
  const kept: string[] = [];
  let len = 0;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const added = (kept.length > 0 ? 1 : 0) + line.length;
    if (len + added > max) break;
    kept.push(line);
    len += added;
  }
  return kept.join('\n');
};

const isFieldKind = (key: string): key is StructureFieldKind =>
  key === 'field_science' || key === 'field_humanities' || key === 'field_general';

const isComponentKind = (key: string): key is StructureComponentKind =>
  key === 'component_material' ||
  key === 'component_book' ||
  key === 'component_eval' ||
  key === 'component_forum' ||
  key === 'component_video' ||
  key === 'component_live';

export const serializeAcademicArchitecture = (model: AcademicArchitectureModel): SiteSectionItem[] => {
  const items: SiteSectionItem[] = [];
  const push = (key: string, title: string, text = ''): void => {
    if (items.length >= MAX_TOTAL_ITEMS) return;
    const cleanTitle = clampText(title, MAX_ITEM_TITLE);
    if (!cleanTitle) return;
    items.push({ key, title: cleanTitle, text: clampText(text, MAX_ITEM_TEXT) });
  };

  push('root', model.rootTitle || 'Año académico', model.rootSubtitle);

  for (const p of model.periods.slice(0, 4)) {
    const lines: string[] = [];
    if (p.subtitle.trim()) lines.push(p.subtitle.trim());
    for (const g of p.grades.slice(0, 12)) {
      const clean = g.trim();
      if (clean) lines.push(`- ${clean}`);
    }
    push('period', p.title, joinLinesWithinLimit(lines));
  }

  if (model.fields.length > 0 && model.curriculumHeading.trim()) {
    push('curriculum_heading', model.curriculumHeading);
  }

  for (const f of model.fields.slice(0, 4)) {
    const areaLines = f.areas.map((a) => a.trim()).filter(Boolean).map((a) => `- ${a}`);
    push(f.kind, f.title, joinLinesWithinLimit(areaLines));
  }

  if (model.showUnits) {
    if (model.unitHeading.trim()) push('unit_heading', model.unitHeading);
    if (model.unitTitle.trim()) push('unit_box', model.unitTitle, model.unitSubtitle);
    if (model.components.length > 0 && model.componentsHeading.trim()) {
      push('components_heading', model.componentsHeading);
    }
    for (const c of model.components.slice(0, 6)) {
      push(c.kind, c.title, c.detail);
    }
  }

  return items;
};

export const parseAcademicArchitecture = (items: SiteSectionItem[] | undefined): AcademicArchitectureModel | null => {
  if (!items || items.length === 0) return null;
  if (!items.some((it) => STRUCTURE_ITEM_KEYS.has(it.key))) return null;

  const rootItem = items.find((it) => it.key === 'root');
  const periods: AcademicArchitecturePeriod[] = [];
  const fields: AcademicArchitectureField[] = [];
  const components: AcademicArchitectureComponent[] = [];

  let curriculumHeading = '';
  let unitHeading = '';
  let unitBox: SiteSectionItem | undefined;
  let componentsHeading = '';

  for (const it of items) {
    if (it.key === 'period') {
      const rawLines = it.text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      let subtitle = '';
      const grades: string[] = [];
      for (const line of rawLines) {
        if (line.startsWith('- ') || line.startsWith('• ')) {
          const g = line.slice(2).trim();
          if (g) grades.push(g);
        } else if (!subtitle && grades.length === 0) {
          subtitle = line;
        } else {
          grades.push(line);
        }
      }
      periods.push({ title: it.title, subtitle, grades });
    } else if (it.key === 'curriculum_heading') {
      curriculumHeading = it.title;
    } else if (isFieldKind(it.key)) {
      const areas = it.text
        .split(/\r?\n/)
        .map((l) => l.trim().replace(/^[-•]\s*/, ''))
        .filter(Boolean);
      fields.push({ kind: it.key, title: it.title, areas });
    } else if (it.key === 'unit_heading') {
      unitHeading = it.title;
    } else if (it.key === 'unit_box') {
      unitBox = it;
    } else if (it.key === 'components_heading') {
      componentsHeading = it.title;
    } else if (isComponentKind(it.key)) {
      components.push({ kind: it.key, title: it.title, detail: it.text });
    }
  }

  const showUnits = Boolean(unitBox || unitHeading || componentsHeading || components.length > 0);

  return {
    rootTitle: rootItem?.title ?? '',
    rootSubtitle: rootItem?.text ?? '',
    periods,
    curriculumHeading: curriculumHeading || 'Organización curricular por grado',
    fields,
    showUnits,
    unitHeading: unitHeading || 'Dentro de cada área curricular',
    unitTitle: unitBox?.title || 'Unidades de aprendizaje',
    unitSubtitle: unitBox?.text ?? '(organizadas y dosificadas)',
    componentsHeading: componentsHeading || 'Componentes de cada unidad',
    components,
  };
};

// ---------- system-data generator helpers ----------

const foldKey = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase();

const ORDINAL_WORDS: Record<number, string> = {
  1: 'Primer',
  2: 'Segundo',
  3: 'Tercer',
  4: 'Cuarto',
  5: 'Quinto',
  6: 'Sexto',
};

const formatGradeLabel = (raw: string, type: InstitutionType): string => {
  const clean = raw.trim();
  if (type === 'EBA' || type === 'EBR') {
    const match = /^([1-6])\.?°?\s*(grado|año)$/i.exec(clean);
    if (match) {
      const num = Number(match[1]);
      const noun = match[2].toLowerCase();
      const word = ORDINAL_WORDS[num];
      if (word) return `${word} ${noun}`;
    }
  }
  return clean;
};

const MONTHS_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const monthOfDate = (iso: string | undefined): string => {
  if (!iso) return '';
  const match = /^\d{4}-(\d{2})-\d{2}/.exec(iso.trim());
  if (!match) return '';
  const idx = Number(match[1]) - 1;
  return MONTHS_ES[idx] ?? '';
};

const formatMonthRange = (startsOn?: string, endsOn?: string): string => {
  const start = monthOfDate(startsOn);
  const end = monthOfDate(endsOn);
  if (start && end && start !== end) return `${start} – ${end}`;
  return start || end || '';
};

const extractYear = (period: { name: string; startsOn?: string }): number | null => {
  const dateMatch = /^(\d{4})-/.exec(period.startsOn ?? '');
  if (dateMatch) return Number(dateMatch[1]);
  const nameMatch = /(20\d{2})/.exec(period.name);
  if (nameMatch) return Number(nameMatch[1]);
  return null;
};

const pickTargetPeriods = (periods: SystemAcademicArchitectureInput['periods'], fallbackYear: number) => {
  const list = periods ?? [];
  const planning = list.filter((p) => p.status === 'planning');
  const active = list.filter((p) => p.status === 'active');
  const preferred = planning.length > 0 ? planning : active.length > 0 ? active : list;
  const year = preferred.map(extractYear).find((y): y is number => y !== null) ?? fallbackYear;
  const ofYear = preferred.filter((p) => extractYear(p) === year);
  return { year, periods: ofYear.length > 0 ? ofYear : preferred };
};

const classifyFieldKindByGroupName = (groupName: string): StructureFieldKind => {
  const k = foldKey(groupName);
  if (/ciencia|matemat|tecnolog/.test(k)) return 'field_science';
  if (/humanidad|letras|comunicacion|social|arte/.test(k)) return 'field_humanities';
  return 'field_general';
};

const isScienceSubject = (code: string, name: string): boolean => {
  const key = `${foldKey(code)} ${foldKey(name)}`;
  // Evaluate Educación Física before Física so PE always lands in Humanidades
  if (/educacion\s+fisica|educacion-fisica/.test(key)) return false;
  return /matemat|cts|ciencia|tecnolog|ept|trabajo|aritmet|algebr|geometr|trigonometr|quimic|biolog|\bfisica\b/.test(key);
};

const defaultFieldsByType = (type: InstitutionType): AcademicArchitectureField[] => {
  if (type === 'EBA') {
    return [
      {
        kind: 'field_science',
        title: 'Campo del conocimiento: Ciencias',
        areas: ['Matemática', 'Ciencia, Tecnología y Salud', 'Educación para el Trabajo'],
      },
      {
        kind: 'field_humanities',
        title: 'Campo del conocimiento: Humanidades',
        areas: [
          'Comunicación',
          'Desarrollo Personal y Ciudadano',
          'Inglés',
          'Arte y Cultura',
          'Educación Religiosa',
          'Educación Física',
        ],
      },
    ];
  }
  if (type === 'EBR') {
    return [
      {
        kind: 'field_science',
        title: 'Ciencias y Tecnología',
        areas: ['Matemática', 'Ciencia y Tecnología', 'Educación para el Trabajo'],
      },
      {
        kind: 'field_humanities',
        title: 'Humanidades y Desarrollo Personal',
        areas: [
          'Comunicación',
          'Inglés',
          'Personal Social / Ciencias Sociales',
          'Arte y Cultura',
          'Educación Física',
          'Educación Religiosa',
        ],
      },
    ];
  }
  if (type === 'CEPRE') {
    return [
      {
        kind: 'field_science',
        title: 'Ciencias y Matemática',
        areas: ['Aritmética', 'Álgebra', 'Geometría', 'Trigonometría', 'Física', 'Química', 'Biología'],
      },
      {
        kind: 'field_humanities',
        title: 'Aptitud y Humanidades',
        areas: ['Razonamiento Matemático', 'Razonamiento Verbal', 'Lenguaje y Literatura', 'Historia y Geografía'],
      },
    ];
  }
  if (type === 'IEST') {
    return [
      {
        kind: 'field_general',
        title: 'Competencias Técnicas y de Empleabilidad',
        areas: ['Unidades didácticas específicas', 'Competencias para la empleabilidad', 'Experiencias formativas (EFSRT)'],
      },
    ];
  }
  return [
    {
      kind: 'field_general',
      title: 'Áreas de desarrollo',
      areas: ['Personal Social', 'Psicomotriz', 'Comunicación', 'Descubrimiento del mundo'],
    },
  ];
};

const buildFieldsFromCurriculum = (
  type: InstitutionType,
  subjects: SystemAcademicArchitectureInput['subjects'],
  modules: SystemAcademicArchitectureInput['modules'],
): AcademicArchitectureField[] => {
  const list = (subjects ?? []).filter((s) => s.name.trim() !== '');
  if (list.length === 0) return defaultFieldsByType(type);

  const nonTutoring = list.filter((s) => s.kind !== 'tutoring');
  const pool = nonTutoring.length > 0 ? nonTutoring : list;

  // IEST organizes units by formative modules when available
  if (type === 'IEST' && modules && modules.length > 0) {
    const byMod = new Map<string, string[]>();
    for (const m of modules) byMod.set(m.id, []);
    const ungrouped: string[] = [];
    for (const s of pool) {
      if (s.moduleId && byMod.has(s.moduleId)) byMod.get(s.moduleId)!.push(s.name.trim());
      else ungrouped.push(s.name.trim());
    }
    const out: AcademicArchitectureField[] = modules
      .map((m) => ({ kind: 'field_general' as const, title: m.name.trim(), areas: byMod.get(m.id) ?? [] }))
      .filter((f) => f.areas.length > 0)
      .slice(0, 4);
    if (ungrouped.length > 0 && out.length < 4) {
      out.push({ kind: 'field_general', title: 'Otras unidades didácticas', areas: ungrouped });
    }
    if (out.length > 0) return out;
  }

  // Respect explicit groupName if any subject defines one
  const hasExplicitGroups = pool.some((s) => Boolean(s.groupName?.trim()));
  if (hasExplicitGroups) {
    const groups = new Map<string, { title: string; areas: string[] }>();
    for (const s of pool) {
      const rawGroup = s.groupName?.trim() || 'Otras áreas';
      const key = foldKey(rawGroup);
      const entry = groups.get(key);
      if (entry) entry.areas.push(s.name.trim());
      else groups.set(key, { title: rawGroup, areas: [s.name.trim()] });
    }
    return [...groups.values()].slice(0, 4).map((g) => ({
      kind: classifyFieldKindByGroupName(g.title),
      title: type === 'EBA' && !/^campo\b/i.test(g.title) ? `Campo del conocimiento: ${g.title}` : g.title,
      areas: g.areas,
    }));
  }

  // Automatic classification into Ciencias and Humanidades when groupName is not set
  const sciences: string[] = [];
  const humanities: string[] = [];
  for (const s of pool) {
    if (isScienceSubject(s.code ?? '', s.name)) sciences.push(s.name.trim());
    else humanities.push(s.name.trim());
  }
  const fields: AcademicArchitectureField[] = [];
  if (sciences.length > 0) {
    fields.push({
      kind: 'field_science',
      title: type === 'EBA' ? 'Campo del conocimiento: Ciencias' : 'Ciencias y Tecnología',
      areas: sciences,
    });
  }
  if (humanities.length > 0) {
    fields.push({
      kind: 'field_humanities',
      title: type === 'EBA' ? 'Campo del conocimiento: Humanidades' : 'Humanidades y Desarrollo Personal',
      areas: humanities,
    });
  }
  return fields.length > 0 ? fields : defaultFieldsByType(type);
};

export const buildAcademicArchitectureFromSystem = (input: SystemAcademicArchitectureInput): AcademicArchitectureModel => {
  const { institutionType: type, levels } = input;
  const fallbackYear = input.referenceYear ?? new Date().getFullYear();
  const { year, periods: targetPeriods } = pickTargetPeriods(input.periods, fallbackYear);

  const rootTitle = type === 'CEPRE' ? `Ciclos académicos ${year}` : `Año académico ${year}`;

  let rootSubtitle = '';
  if (type === 'EBA') {
    const main = levels.find((l) => /avanzado/i.test(l.code ?? '') || /avanzado/i.test(l.name)) ?? levels[levels.length - 1];
    rootSubtitle = levels.length === 1 && main ? `EBA – ${main.name}` : levels.length > 0 ? `EBA – ${levels.map((l) => l.name).join(', ')}` : 'EBA – Ciclo Avanzado';
  } else if (type === 'IEST') {
    rootSubtitle = 'Educación Superior Tecnológica';
  } else if (type === 'CEPRE') {
    rootSubtitle = 'Preparación Preuniversitaria';
  } else {
    rootSubtitle = levels.length > 0 ? `${type} – ${levels.map((l) => l.name).join(', ')}` : type;
  }

  let periods: AcademicArchitecturePeriod[] = [];

  if (type === 'EBA') {
    const primaryLevel =
      levels.find((l) => /avanzado/i.test(l.code ?? '') || /avanzado/i.test(l.name)) ??
      levels.find((l) => l.grades.length > 0) ??
      levels[0];
    const grades = (primaryLevel?.grades.length ? primaryLevel.grades : ['1.° grado', '2.° grado', '3.° grado', '4.° grado']).map((g) =>
      formatGradeLabel(g, type),
    );
    if (targetPeriods.length >= 2) {
      periods = targetPeriods.slice(0, 4).map((p) => ({
        title: p.name,
        subtitle: formatMonthRange(p.startsOn, p.endsOn),
        grades,
      }));
    } else {
      periods = [
        { title: 'Periodo promocional I', subtitle: 'Marzo – Julio', grades },
        { title: 'Periodo promocional II', subtitle: 'Agosto – Diciembre', grades },
      ];
    }
  } else if (type === 'EBR' || type === 'EBE') {
    const activeLevels = levels.length > 0 ? levels : [{ name: 'Primaria', description: '', grades: ['1.° grado', '2.° grado', '3.° grado'] }];
    periods = activeLevels.slice(0, 4).map((l) => ({
      title: l.name,
      subtitle: l.description?.trim() ?? '',
      grades: l.grades.map((g) => formatGradeLabel(g, type)),
    }));
  } else if (type === 'IEST') {
    const firstGrades = levels[0]?.grades ?? ['Semestre I', 'Semestre II', 'Semestre III', 'Semestre IV', 'Semestre V', 'Semestre VI'];
    if (targetPeriods.length >= 2) {
      periods = targetPeriods.slice(0, 4).map((p) => ({
        title: p.name,
        subtitle: formatMonthRange(p.startsOn, p.endsOn),
        grades: firstGrades,
      }));
    } else {
      const programs = levels.length > 0 ? levels : [{ name: 'Programas de estudios', description: '', grades: firstGrades }];
      periods = programs.slice(0, 4).map((l) => ({
        title: l.name,
        subtitle: l.description?.trim() ?? '',
        grades: l.grades,
      }));
    }
  } else {
    // CEPRE
    const areaNames = levels.map((l) => l.name);
    if (targetPeriods.length > 0) {
      periods = targetPeriods.slice(0, 4).map((p) => ({
        title: p.name,
        subtitle: formatMonthRange(p.startsOn, p.endsOn),
        grades: areaNames,
      }));
    } else {
      periods = levels.slice(0, 4).map((l) => ({
        title: l.name,
        subtitle: l.description?.trim() ?? '',
        grades: l.grades,
      }));
    }
  }

  const curriculumHeading =
    type === 'IEST'
      ? 'Organización curricular por módulo'
      : type === 'CEPRE'
        ? 'Organización de cursos por área'
        : 'Organización curricular por grado';

  const unitHeading =
    type === 'IEST' ? 'Dentro de cada unidad didáctica' : type === 'CEPRE' ? 'Dentro de cada curso' : 'Dentro de cada área curricular';

  const complementaryDetail =
    type === 'CEPRE' || type === 'IEST' ? '(guías, lecturas y bibliografía)' : '(textos y portafolios del MINEDU)';

  return {
    rootTitle,
    rootSubtitle,
    periods,
    curriculumHeading,
    fields: buildFieldsFromCurriculum(type, input.subjects, input.modules),
    showUnits: input.classroomEnabled !== false,
    unitHeading,
    unitTitle: 'Unidades de aprendizaje',
    unitSubtitle: '(organizadas y dosificadas)',
    componentsHeading: 'Componentes de cada unidad',
    components: [
      { kind: 'component_material', title: 'Material educativo estructurado y dosificado', detail: '(fichas propias)' },
      { kind: 'component_book', title: 'Material complementario', detail: complementaryDetail },
      { kind: 'component_eval', title: 'Evaluaciones', detail: '(actividades, cuestionarios y evidencias)' },
      { kind: 'component_forum', title: 'Foros', detail: '(participación e intercambio de aprendizajes)' },
      { kind: 'component_video', title: 'Recursos educativos', detail: '(videos, enlaces web y materiales digitales)' },
    ],
  };
};

export const resolvePublicAcademicArchitecture = (site: SiteConfig): AcademicArchitectureModel => {
  const parsed = parseAcademicArchitecture(site.brand?.sections.structure.items);
  if (parsed) return parsed;
  return buildAcademicArchitectureFromSystem({
    institutionType: site.institutionType,
    institutionName: site.name,
    levels: site.brand?.levels ?? [],
  });
};
