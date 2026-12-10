import { Accessibility, Activity, Award, BadgeCheck, Bell, BellRing, BookMarked, BookOpen, Brain, Briefcase, CalendarDays, CalendarRange, ChartColumn, CircleUserRound, ClipboardCheck, ClipboardList, ClipboardPen, Clock, FileCheck, FileSearch, FileSpreadsheet, FileText, FileUp, FolderOpen, GraduationCap, HandHeart, Handshake, HeartHandshake, Headset, Home, IdCard, Inbox, Layers, LayoutDashboard, Library, LibraryBig, LifeBuoy, MessagesSquare, MonitorPlay, NotebookText, Palette, Scale, School, ScrollText, Settings, Shapes, ShieldAlert, ShieldCheck, Trophy, UserCheck, UserCog, Users, UsersRound, Video, Wallet } from 'lucide';
import type { InstitutionType, Management, NavLabel, NavSection } from '../types';

export const DASHBOARD_PATH = '/dashboard';
export const ACCOUNT_PATH = `${DASHBOARD_PATH}/account`;

const path = (segment: string): string => `${DASHBOARD_PATH}/${segment}`;

// Picks the label for the management type, then the institution type, falling back to the shared one
export const resolveLabel = (label: NavLabel, institutionType: InstitutionType, management: Management = 'private'): string => (typeof label === 'string' ? label : (label[management] ?? label[institutionType] ?? label.default));

// Sidebar tree: sections → first-level items → (optional) second-level leaves. Permissions filter it per role and type
export const dashboardNavigation: NavSection[] = [
  {
    label: 'General',
    items: [
      { label: 'Inicio', icon: LayoutDashboard, href: DASHBOARD_PATH, module: 'home' },
      { label: 'Comunicados', icon: Bell, href: path('announcements'), module: 'announcements' },
    ],
  },
  {
    label: 'Académico',
    items: [
      {
        label: 'Estructura académica',
        icon: School,
        children: [
          { label: { default: 'Niveles y grados', EBA: 'Ciclos y grados', CEPRE: 'Áreas y aulas', IEST: 'Programas de estudio', EBE: 'Niveles y aulas' }, icon: Layers, href: path('academic/structure'), module: 'structure' },
          { label: 'Formas de atención', icon: Shapes, href: path('academic/attention-modes'), module: 'attention-modes' },
          { label: { default: 'Bimestres', EBA: 'Periodos promocionales', CEPRE: 'Ciclos', IEST: 'Semestres académicos', EBE: 'Trimestres' }, icon: CalendarRange, href: path('academic/periods'), module: 'periods' },
          { label: 'Plan de estudios', icon: BookOpen, href: path('academic/courses'), module: 'courses' },
          { label: 'Horarios', icon: Clock, href: path('academic/schedules'), module: 'schedules' },
        ],
      },
      {
        label: { default: 'Matrícula', CEPRE: 'Inscripciones' },
        icon: ClipboardList,
        children: [
          { label: { default: 'Matrícula', CEPRE: 'Inscripción por ciclo' }, icon: ClipboardList, href: path('enrollment'), module: 'enrollment' },
          { label: 'Ubicación y convalidación', icon: FileSearch, href: path('enrollment/placement'), module: 'placement' },
          { label: 'Nómina y SIAGIE', icon: FileSpreadsheet, href: path('enrollment/roll'), module: 'roll' },
          { label: 'Importar nómina', icon: FileUp, href: path('enrollment/import'), module: 'enrollment' },
        ],
      },
      {
        label: 'Evaluación',
        icon: GraduationCap,
        children: [
          { label: { default: 'Notas', EBR: 'Notas por competencias', EBA: 'Notas por competencias', IEST: 'Notas (0 a 20)' }, icon: ClipboardCheck, href: path('evaluation/grades'), module: 'grades' },
          { label: { default: 'Libretas', IEST: 'Boletas de notas' }, icon: NotebookText, href: path('evaluation/report-cards'), module: 'report-cards' },
          { label: { default: 'Cierre del año y actas', IEST: 'Cierre del semestre y actas' }, icon: FileCheck, href: path('evaluation/closing'), module: 'closing' },
          { label: 'Informes de progreso', icon: FileText, href: path('evaluation/progress-reports'), module: 'progress-reports' },
          { label: 'Simulacros', icon: Award, href: path('evaluation/mock-exams'), module: 'mock-exams' },
          { label: 'Ranking', icon: Trophy, href: path('evaluation/rankings'), module: 'rankings' },
          { label: 'Banco de preguntas', icon: Library, href: path('evaluation/question-bank'), module: 'question-bank' },
        ],
      },
      { label: 'Material de estudio', icon: FolderOpen, href: path('study-materials'), module: 'study-materials' },
      {
        label: 'Aula virtual',
        icon: MonitorPlay,
        children: [
          { label: 'Aulas', icon: MonitorPlay, href: path('classroom'), module: 'classroom' },
          { label: 'Biblioteca', icon: LibraryBig, href: path('classroom/library'), module: 'classroom-library' },
        ],
      },
      { label: 'Clases en vivo', icon: Video, href: path('live'), module: 'live-classes' },
      {
        label: 'Certificación',
        icon: BadgeCheck,
        children: [
          { label: 'Experiencias formativas', icon: Briefcase, href: path('certification/internships'), module: 'internships' },
          { label: 'Certificados', icon: ScrollText, href: path('certification/certificates'), module: 'certificates' },
          { label: 'Titulación', icon: GraduationCap, href: path('certification/degrees'), module: 'degrees' },
        ],
      },
    ],
  },
  {
    label: 'Personas',
    items: [
      { label: { default: 'Estudiantes', CEPRE: 'Alumnos' }, icon: UsersRound, href: path('students'), module: 'students' },
      { label: 'Docentes y personal', icon: Users, href: path('staff'), module: 'staff' },
      {
        label: 'Asistencia',
        icon: UserCheck,
        children: [
          { label: { default: 'De estudiantes', CEPRE: 'De alumnos' }, icon: UsersRound, href: path('attendance/students'), module: 'student-attendance' },
          { label: 'De docentes', icon: CalendarDays, href: path('attendance/staff'), module: 'staff-attendance' },
          { label: 'Permanencia a distancia', icon: Activity, href: path('attendance/permanence'), module: 'permanence' },
        ],
      },
      { label: 'Carnets', icon: IdCard, href: path('cards'), module: 'cards' },
    ],
  },
  {
    label: 'Bienestar',
    items: [
      {
        label: 'Atención especializada',
        icon: HandHeart,
        children: [
          { label: 'Planes de orientación individual', icon: ClipboardPen, href: path('special-care/individual-plans'), module: 'individual-plans' },
          { label: 'Terapias', icon: Activity, href: path('special-care/therapies'), module: 'therapies' },
          { label: 'Apoyo a la inclusión (SAANEE)', icon: Accessibility, href: path('special-care/inclusion'), module: 'inclusion-support' },
        ],
      },
      { label: 'Tutoría', icon: HeartHandshake, href: path('tutoring'), module: 'tutoring' },
      { label: 'Tutoría virtual', icon: MessagesSquare, href: path('virtual-tutoring'), module: 'virtual-tutoring' },
      { label: 'Convivencia escolar', icon: Scale, href: path('discipline'), module: 'discipline' },
      { label: 'Psicología', icon: Brain, href: path('psychology'), module: 'psychology' },
      { label: 'Escuela de padres', icon: Home, href: path('parent-school'), module: 'parent-school' },
      { label: 'Alertas', icon: ShieldAlert, href: path('wellbeing'), module: 'wellbeing' },
    ],
  },
  {
    label: 'Gestión',
    items: [
      // Public institutions charge no tuition (pensión): only enrollment and the APAFA fee
      { label: { default: 'Pensiones y pagos', public: 'Pagos' }, icon: Wallet, href: path('payments'), module: 'payments' },
      // Public institutions only (managementModules): meetings of the parents' association
      { label: 'APAFA', icon: Handshake, href: path('apafa'), module: 'apafa' },
      { label: 'Reportes', icon: ChartColumn, href: path('reports'), module: 'reports' },
      { label: 'Cumplimiento DRE', icon: ShieldCheck, href: path('compliance'), module: 'compliance' },
      {
        // What visitors send from the institution's public site
        label: 'Atención al público',
        icon: Headset,
        children: [
          { label: 'Consultas', icon: Inbox, href: path('attention/contact'), module: 'contact-requests' },
          { label: 'Libro de Reclamaciones', icon: BookMarked, href: path('attention/complaints'), module: 'complaints-book' },
        ],
      },
      {
        label: 'Configuración',
        icon: Settings,
        children: [
          { label: 'Institución', icon: School, href: path('settings/institution'), module: 'institution' },
          { label: 'Sitio web y marca', icon: Palette, href: path('settings/site'), module: 'institution' },
          { label: 'Usuarios y roles', icon: UserCog, href: path('settings/users'), module: 'users' },
          { label: 'Auditoría', icon: ScrollText, href: path('settings/audit'), module: 'audit' },
        ],
      },
    ],
  },
  {
    label: 'Cuenta',
    items: [
      { label: 'Notificaciones', icon: BellRing, href: path('notifications'), module: 'notifications' },
      { label: 'Mi cuenta', icon: CircleUserRound, href: ACCOUNT_PATH, module: 'account' },
      { label: 'Guía rápida', icon: LifeBuoy, href: path('help'), module: 'account' },
    ],
  },
];
