import type { InstitutionType } from '@/features/protected/dashboard/types';

// Blocks of an institution's home page below the cover (Configuración › Sitio web › Secciones de la portada). Until
// dirección saves them, the home page shows the suggested texts of the institution's kind, so a new client's site
// already looks finished; the panel starts from the same texts. Shared by the public site and the panel

export type SiteSectionKey = 'benefits' | 'modalities' | 'structure' | 'enrollment' | 'faq' | 'cta';

export interface SiteSectionItem {
  key: string;
  title: string;
  text: string;
}

export interface SiteSectionContent {
  enabled: boolean;
  title: string;
  subtitle: string;
  items: SiteSectionItem[];
}

export type SiteSectionsContent = Record<SiteSectionKey, SiteSectionContent>;

export const SITE_SECTION_KEYS: SiteSectionKey[] = ['benefits', 'modalities', 'structure', 'enrollment', 'faq', 'cta'];

// Limits the API enforces (see lt-edu-api validateSections)
export const SITE_SECTION_LIMITS = { benefits: 6, faq: 12, enrollment: 16, steps: 6 } as const;

export type AttentionMode = 'in_person' | 'blended' | 'distance';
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

const item = (key: string, title: string, text = ''): SiteSectionItem => ({ key, title, text });
const requirement = (title: string): SiteSectionItem => item('requirement', title);
const step = (title: string, text: string): SiteSectionItem => item('step', title, text);
const question = (title: string, text: string): SiteSectionItem => item('', title, text);
const section = (title: string, subtitle: string, items: SiteSectionItem[] = [], enabled = true): SiteSectionContent => ({ enabled, title, subtitle, items });

const modalities = (enabled: boolean): SiteSectionContent => section('Formas de atención', 'Elige la que mejor se acomode a tu tiempo.', [item('in_person', '', 'Clases en el local, con tu docente y tus compañeros.'), item('blended', '', 'Parte en el local y parte a distancia, con sesiones de asesoría.'), item('distance', '', 'Estudias desde casa con el aula virtual y sesiones en línea.')], enabled);

const suggested: Record<InstitutionType, () => SiteSectionsContent> = {
  EBA: () => ({
    benefits: section('¿Por qué estudiar con nosotros?', 'Termina tus estudios sin dejar de trabajar ni de atender a tu familia.', [
      item('graduation', 'Certificado con validez oficial', 'La Educación Básica Alternativa tiene la misma validez que la educación básica regular.'),
      item('clock', 'Horarios flexibles', 'Turnos y formas de atención pensados para quienes trabajan.'),
      item('smartphone', 'Desde el celular o la PC', 'Aula virtual con material, tareas y clases en vivo.'),
      item('users', 'Acompañamiento cercano', 'Docentes y tutores que te guían hasta terminar.'),
    ]),
    modalities: modalities(true),
    structure: section('Ciclos y grados', 'Te ubicamos en el grado que te corresponde según tus estudios anteriores.'),
    enrollment: section('Matrícula', 'Lo que necesitas y los pasos para matricularte.', [
      requirement('Copia de tu DNI'),
      requirement('Certificado de estudios del último grado aprobado, si lo tienes'),
      requirement('Una foto tamaño carné'),
      step('Escríbenos', 'Por WhatsApp o desde la página de contacto.'),
      step('Ubicación', 'Revisamos tus estudios anteriores para ubicarte en el grado que te corresponde.'),
      step('Matrícula', 'Presentas tus documentos y quedas registrado en tu sección.'),
      step('Acceso a la plataforma', 'Recibes tu acceso al aula virtual con tu correo.'),
    ]),
    faq: section('Preguntas frecuentes', '', [
      question('¿El certificado tiene validez oficial?', 'Sí. La Educación Básica Alternativa es parte del sistema educativo peruano y su certificado tiene la misma validez que el de la educación básica regular.'),
      question('¿Puedo estudiar si trabajo?', 'Sí. Ofrecemos horarios y formas de atención pensados para personas que trabajan o tienen otras responsabilidades.'),
      question('Dejé el colegio hace años, ¿puedo continuar?', 'Sí. Con tus certificados o una evaluación de ubicación te ubicamos en el grado que te corresponde.'),
      question('¿Cómo son las clases a distancia?', 'Usas el aula virtual desde el celular o la PC: material, tareas y clases en vivo con tu docente.'),
    ]),
    cta: section('¿Listo para terminar tus estudios?', 'Escríbenos y te ayudamos con tu matrícula.'),
  }),
  EBR: () => ({
    benefits: section('¿Por qué elegirnos?', 'Una educación cercana, con las familias al tanto de todo.', [
      item('book', 'Formación integral', 'Aprendizajes por competencias según el Currículo Nacional.'),
      item('users', 'Familias informadas', 'Asistencia, notas y comunicados al instante en la plataforma.'),
      item('shield', 'Ambiente seguro', 'Control de ingreso y acompañamiento de tutoría.'),
      item('star', 'Docentes comprometidos', 'Un equipo que acompaña a cada estudiante.'),
    ]),
    modalities: modalities(false),
    structure: section('Niveles y grados', 'Acompañamos a tus hijos en cada etapa.'),
    enrollment: section('Matrícula', 'Lo que necesitas y los pasos para matricular a tu hijo.', [
      requirement('Copia del DNI del estudiante y del apoderado'),
      requirement('Certificado de estudios o constancia de matrícula del colegio anterior'),
      requirement('Ficha de matrícula completa'),
      step('Solicita información', 'Por WhatsApp o desde la página de contacto.'),
      step('Reserva la vacante', 'Te confirmamos la vacante en el grado que corresponde.'),
      step('Matrícula', 'Presentas los documentos y firmas la ficha de matrícula.'),
      step('Acceso a la plataforma', 'El apoderado recibe su acceso para seguir notas y asistencia.'),
    ]),
    faq: section('Preguntas frecuentes', '', [question('¿Cómo veo las notas y la asistencia de mi hijo?', 'Desde la plataforma, con tu cuenta de apoderado: notas, asistencia y comunicados en un solo lugar.'), question('¿Quedan vacantes?', 'Escríbenos y te confirmamos las vacantes del grado que buscas.'), question('¿Qué necesito para un traslado?', 'La constancia de matrícula del colegio anterior y los documentos de la lista de requisitos.')]),
    cta: section('¿Quieres matricular a tu hijo?', 'Escríbenos y te contamos todo sobre la matrícula.'),
  }),
  EBE: () => ({
    benefits: section('Nuestra atención', 'Cada estudiante con un plan pensado para él.', [
      item('heart', 'Atención especializada', 'Equipo docente y de terapia preparado para cada necesidad.'),
      item('star', 'Planes individuales', 'Un plan de orientación individual para cada estudiante.'),
      item('users', 'Trabajo con las familias', 'Las familias participan y siguen los avances en la plataforma.'),
      item('shield', 'Ambiente seguro y accesible', 'Espacios adaptados y acompañamiento permanente.'),
    ]),
    modalities: modalities(false),
    structure: section('Niveles y aulas', 'Atendemos a cada estudiante según su edad y sus necesidades.'),
    enrollment: section('Matrícula', 'Lo que necesitas y los pasos para la matrícula.', [
      requirement('Copia del DNI del estudiante y del apoderado'),
      requirement('Certificado o informe de discapacidad, si lo tiene'),
      requirement('Informes médicos o psicológicos previos, si los tiene'),
      step('Solicita una entrevista', 'Por WhatsApp o desde la página de contacto.'),
      step('Evaluación', 'Conocemos al estudiante y sus necesidades.'),
      step('Matrícula', 'Presentas los documentos y acordamos su plan de atención.'),
    ]),
    faq: section('Preguntas frecuentes', '', [question('¿Qué es el SAANEE?', 'Es el servicio de apoyo y asesoramiento que acompaña la inclusión de estudiantes con necesidades educativas especiales en colegios regulares.'), question('¿Cómo sigo el avance de mi hijo?', 'Desde la plataforma, con tu cuenta de apoderado: asistencia, informes y comunicados.')]),
    cta: section('¿Quieres conocernos?', 'Escríbenos y agendamos una entrevista.'),
  }),
  CEPRE: () => ({
    benefits: section('Prepárate para ingresar', 'Todo lo que necesitas para lograr tu vacante.', [
      item('award', 'Simulacros periódicos', 'Practica con exámenes tipo admisión y mide tu avance.'),
      item('star', 'Ranking y seguimiento', 'Conoce tu puesto y en qué cursos reforzar.'),
      item('video', 'Clases y material en línea', 'Repasa cuando quieras desde el aula virtual.'),
      item('book', 'Banco de preguntas', 'Miles de preguntas para practicar por curso.'),
    ]),
    modalities: modalities(false),
    structure: section('Áreas y aulas', 'Prepárate según la carrera a la que postulas.'),
    enrollment: section('Inscripción', 'Lo que necesitas y los pasos para inscribirte.', [requirement('Copia de tu DNI'), requirement('Una foto tamaño carné'), step('Escríbenos', 'Por WhatsApp o desde la página de contacto.'), step('Elige tu área y ciclo', 'Te ayudamos a elegir según la carrera a la que postulas.'), step('Inscripción', 'Completas tu ficha y recibes tu acceso a la plataforma.')]),
    faq: section('Preguntas frecuentes', '', [question('¿Cada cuánto hay simulacros?', 'Según el ciclo; los resultados y el ranking se publican en la plataforma.'), question('¿Puedo repasar las clases?', 'Sí. El material y las clases quedan en el aula virtual.')]),
    cta: section('¿Listo para ingresar a la universidad?', 'Escríbenos y te contamos los próximos ciclos.'),
  }),
  IEST: () => ({
    benefits: section('¿Por qué estudiar con nosotros?', 'Formación técnica para trabajar en lo que te gusta.', [
      item('graduation', 'Formación profesional técnica', 'Programas de estudio con enfoque en el trabajo.'),
      item('calendar', 'Experiencias formativas', 'Prácticas en empresas e instituciones durante la carrera.'),
      item('smartphone', 'Aula virtual', 'Material, tareas y clases en línea.'),
      item('users', 'Docentes con experiencia', 'Profesionales que enseñan desde la práctica.'),
    ]),
    modalities: modalities(false),
    structure: section('Programas de estudio', 'Conoce nuestras carreras y sus semestres.'),
    enrollment: section('Admisión', 'Lo que necesitas y los pasos para postular.', [
      requirement('Copia de tu DNI'),
      requirement('Certificado de estudios de secundaria completa'),
      requirement('Una foto tamaño carné'),
      step('Escríbenos', 'Por WhatsApp o desde la página de contacto.'),
      step('Inscripción al proceso de admisión', 'Eliges tu programa de estudios y presentas tus documentos.'),
      step('Matrícula', 'Una vez admitido, te matriculas y recibes tu acceso a la plataforma.'),
    ]),
    faq: section('Preguntas frecuentes', '', [question('¿Necesito secundaria completa?', 'Sí. Para postular a un programa de estudios se requiere haber concluido la educación básica.'), question('¿Hay prácticas durante la carrera?', 'Sí. Las experiencias formativas en situaciones reales de trabajo son parte del plan de estudios.')]),
    cta: section('¿Listo para estudiar una carrera?', 'Escríbenos y te contamos sobre el próximo proceso de admisión.'),
  }),
};

// Suggested blocks of a kind: a fresh copy every time, safe to edit
export const defaultSiteSections = (type: InstitutionType): SiteSectionsContent => suggested[type]();

// One block as the API returns it (absent fields read as empty)
const fromRemote = (s: Partial<SiteSectionContent> | undefined): SiteSectionContent => ({
  enabled: s?.enabled ?? false,
  title: s?.title ?? '',
  subtitle: s?.subtitle ?? '',
  items: (s?.items ?? []).map(({ key, title, text }) => ({ key, title, text })),
});

// The saved blocks, or the suggested ones of the kind while the institution never saved them
export const resolveSiteSections = (remote: ({ saved: boolean } & Partial<Record<SiteSectionKey, Partial<SiteSectionContent>>>) | undefined, type: InstitutionType): SiteSectionsContent =>
  remote?.saved ? { benefits: fromRemote(remote.benefits), modalities: fromRemote(remote.modalities), structure: fromRemote(remote.structure), enrollment: fromRemote(remote.enrollment), faq: fromRemote(remote.faq), cta: fromRemote(remote.cta) } : defaultSiteSections(type);
