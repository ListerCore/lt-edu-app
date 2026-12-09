import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildAcademicArchitectureFromSystem,
  parseAcademicArchitecture,
  serializeAcademicArchitecture,
  type AcademicArchitectureModel,
} from './site-structure-architecture';

test('serializeAcademicArchitecture and parseAcademicArchitecture round-trip cleanly', () => {
  const model: AcademicArchitectureModel = {
    rootTitle: 'Año académico 2027',
    rootSubtitle: 'EBA – Ciclo Avanzado',
    periods: [
      { title: 'Periodo promocional I', subtitle: 'Marzo – Julio', grades: ['Primer grado', 'Segundo grado'] },
      { title: 'Periodo promocional II', subtitle: '', grades: ['Tercer grado', 'Cuarto grado'] },
    ],
    curriculumHeading: 'Organización curricular por grado',
    fields: [
      { kind: 'field_science', title: 'Campo del conocimiento: Ciencias', areas: ['Matemática', 'Ciencia, Tecnología y Salud'] },
      { kind: 'field_humanities', title: 'Campo del conocimiento: Humanidades', areas: ['Comunicación', 'Educación Física'] },
    ],
    showUnits: true,
    unitHeading: 'Dentro de cada área curricular',
    unitTitle: 'Unidades de aprendizaje',
    unitSubtitle: '(organizadas y dosificadas)',
    componentsHeading: 'Componentes de cada unidad',
    components: [
      { kind: 'component_material', title: 'Material educativo', detail: '(fichas propias)' },
      { kind: 'component_eval', title: 'Evaluaciones', detail: '(actividades y evidencias)' },
    ],
  };

  const items = serializeAcademicArchitecture(model);
  const parsed = parseAcademicArchitecture(items);
  assert.ok(parsed);
  assert.equal(parsed.rootTitle, model.rootTitle);
  assert.equal(parsed.rootSubtitle, model.rootSubtitle);
  assert.deepEqual(parsed.periods, model.periods);
  assert.equal(parsed.curriculumHeading, model.curriculumHeading);
  assert.deepEqual(parsed.fields, model.fields);
  assert.equal(parsed.showUnits, true);
  assert.equal(parsed.unitTitle, model.unitTitle);
  assert.deepEqual(parsed.components, model.components);
});

test('serializeAcademicArchitecture omits unit and component items when showUnits is false', () => {
  const model = buildAcademicArchitectureFromSystem({
    institutionType: 'EBA',
    levels: [{ code: 'avanzado', name: 'Ciclo Avanzado', grades: ['1.° grado', '2.° grado'] }],
    classroomEnabled: false,
    referenceYear: 2027,
  });
  assert.equal(model.showUnits, false);
  const items = serializeAcademicArchitecture(model);
  assert.equal(items.some((it) => it.key === 'unit_box' || it.key.startsWith('component_')), false);
  const parsed = parseAcademicArchitecture(items);
  assert.ok(parsed);
  assert.equal(parsed.showUnits, false);
});

test('buildAcademicArchitectureFromSystem builds EBA architecture with single annual period and auto-classified subjects', () => {
  const model = buildAcademicArchitectureFromSystem({
    institutionType: 'EBA',
    levels: [
      { code: 'avanzado', name: 'Ciclo Avanzado', grades: ['1.° grado', '2.° grado', '3.° grado', '4.° grado'] },
    ],
    periods: [
      { name: 'Periodo promocional 2027', status: 'planning', startsOn: '2027-03-15', endsOn: '2027-12-10' },
    ],
    subjects: [
      { code: 'matematica', name: 'Matemática', kind: 'area' },
      { code: 'cts', name: 'Ciencia, Tecnología y Salud', kind: 'area' },
      { code: 'ept', name: 'Educación para el Trabajo', kind: 'area' },
      { code: 'comunicacion', name: 'Comunicación', kind: 'area' },
      { code: 'dpc', name: 'Desarrollo Personal y Ciudadano', kind: 'area' },
      { code: 'ingles', name: 'Inglés', kind: 'area' },
      { code: 'arte-cultura', name: 'Arte y Cultura', kind: 'area' },
      { code: 'educacion-religiosa', name: 'Educación Religiosa', kind: 'area' },
      { code: 'educacion-fisica', name: 'Educación Física', kind: 'area' },
    ],
    classroomEnabled: true,
  });

  assert.equal(model.rootTitle, 'Año académico 2027');
  assert.equal(model.rootSubtitle, 'EBA – Ciclo Avanzado');
  assert.equal(model.periods.length, 2);
  assert.equal(model.periods[0].title, 'Periodo promocional I');
  assert.equal(model.periods[0].subtitle, 'Marzo – Julio');
  assert.deepEqual(model.periods[0].grades, ['Primer grado', 'Segundo grado', 'Tercer grado', 'Cuarto grado']);

  assert.equal(model.fields.length, 2);
  assert.equal(model.fields[0].kind, 'field_science');
  assert.deepEqual(model.fields[0].areas, ['Matemática', 'Ciencia, Tecnología y Salud', 'Educación para el Trabajo']);
  assert.equal(model.fields[1].kind, 'field_humanities');
  assert.ok(model.fields[1].areas.includes('Educación Física'));
  assert.equal(model.showUnits, true);
  assert.equal(model.components.length, 5);
});

test('buildAcademicArchitectureFromSystem respects explicit groupName and EBR/IEST profiles', () => {
  const ebaGrouped = buildAcademicArchitectureFromSystem({
    institutionType: 'EBA',
    levels: [{ code: 'avanzado', name: 'Ciclo Avanzado', grades: ['1.° grado'] }],
    periods: [
      { name: 'Periodo promocional I', status: 'active', startsOn: '2027-03-01', endsOn: '2027-07-15' },
      { name: 'Periodo promocional II', status: 'active', startsOn: '2027-08-01', endsOn: '2027-12-20' },
    ],
    subjects: [
      { code: 'mat', name: 'Matemática', groupName: 'Ciencias' },
      { code: 'com', name: 'Comunicación', groupName: 'Humanidades' },
    ],
  });
  assert.equal(ebaGrouped.periods[0].subtitle, 'Marzo – Julio');
  assert.equal(ebaGrouped.periods[1].subtitle, 'Agosto – Diciembre');
  assert.equal(ebaGrouped.fields[0].title, 'Campo del conocimiento: Ciencias');
  assert.equal(ebaGrouped.fields[1].title, 'Campo del conocimiento: Humanidades');

  const ebr = buildAcademicArchitectureFromSystem({
    institutionType: 'EBR',
    levels: [
      { name: 'Primaria', description: 'Ciclos III, IV y V.', grades: ['1.° grado', '2.° grado'] },
      { name: 'Secundaria', description: 'Ciclos VI y VII.', grades: ['1.° año', '2.° año'] },
    ],
    referenceYear: 2027,
  });
  assert.equal(ebr.periods[0].title, 'Primaria');
  assert.deepEqual(ebr.periods[0].grades, ['Primer grado', 'Segundo grado']);
  assert.deepEqual(ebr.periods[1].grades, ['Primer año', 'Segundo año']);

  const iest = buildAcademicArchitectureFromSystem({
    institutionType: 'IEST',
    levels: [{ name: 'Desarrollo de Sistemas', grades: ['Semestre I', 'Semestre II'] }],
    modules: [{ id: 'm1', name: 'Módulo I: Análisis y Diseño' }],
    subjects: [{ name: 'Base de Datos', moduleId: 'm1' }],
    referenceYear: 2027,
  });
  assert.equal(iest.curriculumHeading, 'Organización curricular por módulo');
  assert.equal(iest.fields[0].title, 'Módulo I: Análisis y Diseño');
  assert.deepEqual(iest.fields[0].areas, ['Base de Datos']);
});
