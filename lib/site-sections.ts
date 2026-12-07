import type { InstitutionType } from '@/features/protected/dashboard/types';
import type { AttentionMode, PlatformScreen, SiteDesignChoice, SiteOrderedKey, SiteSectionContent, SiteSectionItem, SiteSectionKey, SiteSectionsContent, SiteStyle } from './types';

// Blocks of an institution's home page below the cover (Configuración › Sitio web › Secciones de la portada) and the
// look the platform picks for them. Until dirección saves the blocks, the home page shows the suggested texts of the
// institution's kind, so a new client's site already looks finished; the panel starts from the same texts. Shared by
// the public site and the panel

export const SITE_SECTION_KEYS: SiteSectionKey[] = ['platform', 'benefits', 'modalities', 'structure', 'enrollment', 'faq', 'cta'];

// Limits the API enforces (see lt-edu-api validateSections)
export const SITE_SECTION_LIMITS = { platform: 4, benefits: 6, faq: 12, enrollment: 16, steps: 6 } as const;

export const ATTENTION_MODES: AttentionMode[] = ['in_person', 'blended', 'distance'];
export const attentionModeLabel: Record<AttentionMode, string> = { in_person: 'Presencial', blended: 'Semipresencial', distance: 'A distancia' };

// Icons a benefit card may use (the API accepts these keys only)
export const BENEFIT_ICONS = [
  { key: 'award', label: 'Medalla' },
  { key: 'graduation', label: 'Birrete' },
  { key: 'clock', label: 'Reloj' },
  { key: 'calendar', label: 'Calendario' },
  { key: 'smartphone', label: 'Celular' },
  { key: 'video', label: 'Video' },
  { key: 'users', label: 'Personas' },
  { key: 'book', label: 'Libro' },
  { key: 'shield', label: 'Escudo' },
  { key: 'map', label: 'Ubicación' },
  { key: 'heart', label: 'Corazón' },
  { key: 'star', label: 'Estrella' },
] as const;

// Sample screens of the platform block, one per card (the API accepts these keys only)
export const PLATFORM_SCREENS: Array<{ key: PlatformScreen; label: string }> = [
  { key: 'class', label: 'Clase en vivo' },
  { key: 'assignments', label: 'Tareas' },
  { key: 'grades', label: 'Notas' },
  { key: 'attendance', label: 'Asistencia' },
];

const typeByKind: Record<string, InstitutionType> = { ebr: 'EBR', eba: 'EBA', ebe: 'EBE', cepre: 'CEPRE', institute: 'IEST' };

// Institution kind of the API (ebr, eba…) to the panel's type; unknown kinds read as EBR
export const institutionTypeOf = (kind: string): InstitutionType => typeByKind[kind] ?? 'EBR';

// Name of the structure block and of its menu link for each kind
export const structureLabel: Record<InstitutionType, { title: string; nav: string }> = {
  EBR: { title: 'Niveles y grados', nav: 'Niveles' },
  EBA: { title: 'Ciclos y grados', nav: 'Ciclos' },
  EBE: { title: 'Niveles y aulas', nav: 'Niveles' },
  CEPRE: { title: 'Áreas y aulas', nav: 'Áreas' },
  IEST: { title: 'Programas de estudio', nav: 'Programas' },
};

// Panel names of the blocks
export const sectionLabel = (key: SiteSectionKey, type: InstitutionType): string => ({ platform: 'Aula virtual', benefits: 'Beneficios', modalities: 'Formas de atención', structure: structureLabel[type].title, enrollment: 'Matrícula', faq: 'Preguntas frecuentes', cta: 'Llamado final' })[key];

// ---------- design (platform superadmin) ----------

export const SITE_STYLES: Array<{ key: SiteStyle; label: string; hint: string }> = [
  { key: 'modern', label: 'Moderno', hint: 'Esquinas redondeadas, degradados de la marca y sombras suaves.' },
  { key: 'institutional', label: 'Institucional', hint: 'Esquinas rectas y líneas finas: sobrio, para colegios tradicionales.' },
  { key: 'minimal', label: 'Minimalista', hint: 'Sin sombras ni fondos de color, mucho espacio y títulos grandes.' },
  { key: 'vivid', label: 'Vistoso', hint: 'Portada a pantalla completa con foto o video, títulos muy grandes, más color y muestras del aula virtual.' },
];

export const SITE_ORDERED_KEYS: SiteOrderedKey[] = ['platform', 'benefits', 'modalities', 'structure', 'enrollment', 'faq'];

// Layouts of each block; the first one is the default (the API accepts these keys only)
export const SITE_VARIANTS: Record<SiteSectionKey, Array<{ key: string; label: string }>> = {
  platform: [{ key: 'screens', label: 'Pantallas' }],
  benefits: [
    { key: 'mosaic', label: 'Mosaico' },
    { key: 'grid', label: 'Grilla' },
  ],
  modalities: [
    { key: 'cards', label: 'Tarjetas' },
    { key: 'list', label: 'Lista' },
  ],
  structure: [
    { key: 'timeline', label: 'Línea de tiempo' },
    { key: 'cards', label: 'Tarjetas' },
  ],
  enrollment: [
    { key: 'timeline', label: 'Línea de pasos' },
    { key: 'cards', label: 'Tarjetas numeradas' },
  ],
  faq: [
    { key: 'split', label: 'Dos columnas' },
    { key: 'simple', label: 'Lista simple' },
  ],
  cta: [
    { key: 'gradient', label: 'Degradado' },
    { key: 'simple', label: 'Sobrio' },
  ],
};

// The stored design with every gap filled: known style, every block once in the order, a known variant per block
export const resolveSiteDesign = (remote: { style: string; order: string[]; variants: Record<string, string> } | undefined): SiteDesignChoice => {
  const style = SITE_STYLES.some(({ key }) => key === remote?.style) ? (remote?.style as SiteStyle) : 'modern';
  const order = [...new Set((remote?.order ?? []).filter((k): k is SiteOrderedKey => SITE_ORDERED_KEYS.includes(k as SiteOrderedKey)))];
  // Orders saved before the platform block existed do not name it: it follows the cover
  if (!order.includes('platform')) order.unshift('platform');
  for (const k of SITE_ORDERED_KEYS) if (!order.includes(k)) order.push(k);
  const variants = Object.fromEntries(SITE_SECTION_KEYS.map((k) => [k, SITE_VARIANTS[k].some(({ key }) => key === remote?.variants?.[k]) ? (remote?.variants[k] as string) : SITE_VARIANTS[k][0].key])) as Record<SiteSectionKey, string>;
  return { style, order, variants };
};

// ---------- suggested texts per kind ----------

const item = (key: string, title: string, text = ''): SiteSectionItem => ({ key, title, text });
const requirement = (title: string): SiteSectionItem => item('requirement', title);
const step = (title: string, text: string): SiteSectionItem => item('step', title, text);
const question = (title: string, text: string): SiteSectionItem => item('', title, text);
const section = (kicker: string, title: string, subtitle: string, items: SiteSectionItem[] = [], enabled = true): SiteSectionContent => ({ enabled, kicker, title, subtitle, items });

const modalities = (enabled: boolean): SiteSectionContent => section('Modalidades', 'Estudia *a tu manera*', 'Elige la forma de atención que mejor se acomode a tu tiempo.', [item('in_person', '', 'Clases en el local, con tu docente y tus compañeros.'), item('blended', '', 'Parte en el local y parte a distancia, con sesiones de asesoría.'), item('distance', '', 'Estudias desde casa con el aula virtual y sesiones en línea.')], enabled);

// What anyone finds in the platform, whatever the kind; each card draws a sample screen
const platform = (grades = 'Notas *al día*'): SiteSectionContent =>
  section('Aula virtual', 'Así es tu *aula virtual*', 'Clases, tareas, notas y asistencia en un solo lugar, desde el celular o la PC.', [
    item('class', 'Clases *en vivo*', 'Entra a tu clase y encuentra el material en el mismo lugar.'),
    item('assignments', 'Tareas *ordenadas*', 'Mira qué falta entregar y cuándo vence.'),
    item('grades', grades, 'Revisa tu avance en cada curso.'),
    item('attendance', 'Asistencia *clara*', 'Cada día registrado, sin sorpresas.'),
  ]);

const suggested: Record<InstitutionType, () => SiteSectionsContent> = {
  EBA: () => ({
    platform: platform(),
    benefits: section('Por qué elegirnos', '¿Por qué estudiar *con nosotros*?', 'Termina tus estudios sin dejar de trabajar ni de atender a tu familia.', [
      item('graduation', 'Certificado con validez oficial', 'La Educación Básica Alternativa tiene la misma validez que la educación básica regular.'),
      item('clock', 'Horarios flexibles', 'Turnos y formas de atención pensados para quienes trabajan.'),
      item('smartphone', 'Desde el celular o la PC', 'Aula virtual con material, tareas y clases en vivo.'),
      item('users', 'Acompañamiento cercano', 'Docentes y tutores que te guían hasta terminar.'),
    ]),
    modalities: modalities(true),
    structure: section('Ciclos', 'Ciclos y *grados*', 'Te ubicamos en el grado que te corresponde según tus estudios anteriores.'),
    enrollment: section('Matrícula abierta', 'Matricúlate en *cuatro pasos*', 'Lo que necesitas y cómo hacerlo.', [
      requirement('Copia de tu DNI'),
      requirement('Certificado de estudios del último grado aprobado, si lo tienes'),
      requirement('Una foto tamaño carné'),
      step('Escríbenos', 'Por WhatsApp o desde la página de contacto.'),
      step('Ubicación', 'Revisamos tus estudios anteriores para ubicarte en el grado que te corresponde.'),
      step('Matrícula', 'Presentas tus documentos y quedas registrado en tu sección.'),
      step('Acceso a la plataforma', 'Recibes tu acceso al aula virtual con tu correo.'),
    ]),
    faq: section('Dudas', 'Preguntas *frecuentes*', '¿No encuentras tu respuesta? Escríbenos.', [
      question('¿El certificado tiene validez oficial?', 'Sí. La Educación Básica Alternativa es parte del sistema educativo peruano y su certificado tiene la misma validez que el de la educación básica regular.'),
      question('¿Puedo estudiar si trabajo?', 'Sí. Ofrecemos horarios y formas de atención pensados para personas que trabajan o tienen otras responsabilidades.'),
      question('Dejé el colegio hace años, ¿puedo continuar?', 'Sí. Con tus certificados o una evaluación de ubicación te ubicamos en el grado que te corresponde.'),
      question('¿Cómo son las clases a distancia?', 'Usas el aula virtual desde el celular o la PC: material, tareas y clases en vivo con tu docente.'),
    ]),
    cta: section('', '¿Listo para *terminar tus estudios*?', 'Escríbenos y te ayudamos con tu matrícula.'),
  }),
  EBR: () => ({
    platform: platform(),
    benefits: section('Por qué elegirnos', 'Una educación *cercana*', 'Con las familias al tanto de todo.', [
      item('book', 'Formación integral', 'Aprendizajes por competencias según el Currículo Nacional.'),
      item('users', 'Familias informadas', 'Asistencia, notas y comunicados al instante en la plataforma.'),
      item('shield', 'Ambiente seguro', 'Control de ingreso y acompañamiento de tutoría.'),
      item('star', 'Docentes comprometidos', 'Un equipo que acompaña a cada estudiante.'),
    ]),
    modalities: modalities(false),
    structure: section('Niveles', 'Niveles y *grados*', 'Acompañamos a tus hijos en cada etapa.'),
    enrollment: section('Matrícula', 'Matricula a tu hijo *paso a paso*', 'Lo que necesitas y cómo hacerlo.', [
      requirement('Copia del DNI del estudiante y del apoderado'),
      requirement('Certificado de estudios o constancia de matrícula del colegio anterior'),
      requirement('Ficha de matrícula completa'),
      step('Solicita información', 'Por WhatsApp o desde la página de contacto.'),
      step('Reserva la vacante', 'Te confirmamos la vacante en el grado que corresponde.'),
      step('Matrícula', 'Presentas los documentos y firmas la ficha de matrícula.'),
      step('Acceso a la plataforma', 'El apoderado recibe su acceso para seguir notas y asistencia.'),
    ]),
    faq: section('Dudas', 'Preguntas *frecuentes*', '¿No encuentras tu respuesta? Escríbenos.', [
      question('¿Cómo veo las notas y la asistencia de mi hijo?', 'Desde la plataforma, con tu cuenta de apoderado: notas, asistencia y comunicados en un solo lugar.'),
      question('¿Quedan vacantes?', 'Escríbenos y te confirmamos las vacantes del grado que buscas.'),
      question('¿Qué necesito para un traslado?', 'La constancia de matrícula del colegio anterior y los documentos de la lista de requisitos.'),
    ]),
    cta: section('', '¿Quieres *matricular a tu hijo*?', 'Escríbenos y te contamos todo sobre la matrícula.'),
  }),
  EBE: () => ({
    platform: platform('Informes *de avance*'),
    benefits: section('Nuestra atención', 'Un plan *para cada estudiante*', 'Atención especializada con las familias como parte del equipo.', [
      item('heart', 'Atención especializada', 'Equipo docente y de terapia preparado para cada necesidad.'),
      item('star', 'Planes individuales', 'Un plan de orientación individual para cada estudiante.'),
      item('users', 'Trabajo con las familias', 'Las familias participan y siguen los avances en la plataforma.'),
      item('shield', 'Ambiente seguro y accesible', 'Espacios adaptados y acompañamiento permanente.'),
    ]),
    modalities: modalities(false),
    structure: section('Niveles', 'Niveles y *aulas*', 'Atendemos a cada estudiante según su edad y sus necesidades.'),
    enrollment: section('Matrícula', 'Así es *la matrícula*', 'Lo que necesitas y cómo hacerlo.', [
      requirement('Copia del DNI del estudiante y del apoderado'),
      requirement('Certificado o informe de discapacidad, si lo tiene'),
      requirement('Informes médicos o psicológicos previos, si los tiene'),
      step('Solicita una entrevista', 'Por WhatsApp o desde la página de contacto.'),
      step('Evaluación', 'Conocemos al estudiante y sus necesidades.'),
      step('Matrícula', 'Presentas los documentos y acordamos su plan de atención.'),
    ]),
    faq: section('Dudas', 'Preguntas *frecuentes*', '¿No encuentras tu respuesta? Escríbenos.', [question('¿Qué es el SAANEE?', 'Es el servicio de apoyo y asesoramiento que acompaña la inclusión de estudiantes con necesidades educativas especiales en colegios regulares.'), question('¿Cómo sigo el avance de mi hijo?', 'Desde la plataforma, con tu cuenta de apoderado: asistencia, informes y comunicados.')]),
    cta: section('', '¿Quieres *conocernos*?', 'Escríbenos y agendamos una entrevista.'),
  }),
  CEPRE: () => ({
    platform: platform(),
    benefits: section('Preparación', 'Prepárate para *ingresar*', 'Todo lo que necesitas para lograr tu vacante.', [
      item('award', 'Simulacros periódicos', 'Practica con exámenes tipo admisión y mide tu avance.'),
      item('star', 'Ranking y seguimiento', 'Conoce tu puesto y en qué cursos reforzar.'),
      item('video', 'Clases y material en línea', 'Repasa cuando quieras desde el aula virtual.'),
      item('book', 'Banco de preguntas', 'Preguntas para practicar por curso.'),
    ]),
    modalities: modalities(false),
    structure: section('Áreas', 'Áreas y *aulas*', 'Prepárate según la carrera a la que postulas.'),
    enrollment: section('Inscripciones abiertas', 'Inscríbete *en tres pasos*', 'Lo que necesitas y cómo hacerlo.', [requirement('Copia de tu DNI'), requirement('Una foto tamaño carné'), step('Escríbenos', 'Por WhatsApp o desde la página de contacto.'), step('Elige tu área y ciclo', 'Te ayudamos a elegir según la carrera a la que postulas.'), step('Inscripción', 'Completas tu ficha y recibes tu acceso a la plataforma.')]),
    faq: section('Dudas', 'Preguntas *frecuentes*', '¿No encuentras tu respuesta? Escríbenos.', [question('¿Cada cuánto hay simulacros?', 'Según el ciclo; los resultados y el ranking se publican en la plataforma.'), question('¿Puedo repasar las clases?', 'Sí. El material y las clases quedan en el aula virtual.')]),
    cta: section('', '¿Listo para *ingresar a la universidad*?', 'Escríbenos y te contamos los próximos ciclos.'),
  }),
  IEST: () => ({
    platform: platform(),
    benefits: section('Por qué elegirnos', 'Estudia una carrera *con futuro*', 'Formación técnica para trabajar en lo que te gusta.', [
      item('graduation', 'Formación profesional técnica', 'Programas de estudio con enfoque en el trabajo.'),
      item('calendar', 'Experiencias formativas', 'Prácticas en empresas e instituciones durante la carrera.'),
      item('smartphone', 'Aula virtual', 'Material, tareas y clases en línea.'),
      item('users', 'Docentes con experiencia', 'Profesionales que enseñan desde la práctica.'),
    ]),
    modalities: modalities(false),
    structure: section('Carreras', 'Programas *de estudio*', 'Conoce nuestras carreras y sus semestres.'),
    enrollment: section('Admisión', 'Postula *en tres pasos*', 'Lo que necesitas y cómo hacerlo.', [
      requirement('Copia de tu DNI'),
      requirement('Certificado de estudios de secundaria completa'),
      requirement('Una foto tamaño carné'),
      step('Escríbenos', 'Por WhatsApp o desde la página de contacto.'),
      step('Inscripción al proceso de admisión', 'Eliges tu programa de estudios y presentas tus documentos.'),
      step('Matrícula', 'Una vez admitido, te matriculas y recibes tu acceso a la plataforma.'),
    ]),
    faq: section('Dudas', 'Preguntas *frecuentes*', '¿No encuentras tu respuesta? Escríbenos.', [question('¿Necesito secundaria completa?', 'Sí. Para postular a un programa de estudios se requiere haber concluido la educación básica.'), question('¿Hay prácticas durante la carrera?', 'Sí. Las experiencias formativas en situaciones reales de trabajo son parte del plan de estudios.')]),
    cta: section('', '¿Listo para *estudiar una carrera*?', 'Escríbenos y te contamos sobre el próximo proceso de admisión.'),
  }),
};

// Suggested blocks of a kind: a fresh copy every time, safe to edit
export const defaultSiteSections = (type: InstitutionType): SiteSectionsContent => suggested[type]();

// One block as the API returns it (absent fields read as empty)
const fromRemote = (s: Partial<SiteSectionContent> | undefined): SiteSectionContent => ({
  enabled: s?.enabled ?? false,
  kicker: s?.kicker ?? '',
  title: s?.title ?? '',
  subtitle: s?.subtitle ?? '',
  items: (s?.items ?? []).map(({ key, title, text }) => ({ key, title, text })),
});

// The platform block came after the others: a site saved without it (no title, no cards) starts from the suggested one
const platformOf = (s: Partial<SiteSectionContent> | undefined, type: InstitutionType): SiteSectionContent => (s?.enabled || s?.title || s?.items?.length ? fromRemote(s) : defaultSiteSections(type).platform);

// The saved blocks, or the suggested ones of the kind while the institution never saved them
export const resolveSiteSections = (remote: ({ saved: boolean } & Partial<Record<SiteSectionKey, Partial<SiteSectionContent>>>) | undefined, type: InstitutionType): SiteSectionsContent =>
  remote?.saved ? { platform: platformOf(remote.platform, type), benefits: fromRemote(remote.benefits), modalities: fromRemote(remote.modalities), structure: fromRemote(remote.structure), enrollment: fromRemote(remote.enrollment), faq: fromRemote(remote.faq), cta: fromRemote(remote.cta) } : defaultSiteSections(type);

// Splits a title into plain runs and the runs marked between *asterisks* (a lone asterisk stays as typed)
export const highlightRuns = (text: string): Array<{ text: string; marked: boolean }> =>
  text
    .split(/(\*[^*]+\*)/)
    .filter(Boolean)
    .map((part) => (part.length > 2 && part.startsWith('*') && part.endsWith('*') ? { text: part.slice(1, -1), marked: true } : { text: part, marked: false }));

// The title without its asterisks: for the browser tab, the menu and accessible names
export const plainTitle = (text: string): string =>
  highlightRuns(text)
    .map(({ text: t }) => t)
    .join('');
