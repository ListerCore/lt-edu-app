'use client';

import type { JSX } from 'react';
import { Columns2, Compass, LayoutTemplate, Monitor, PanelTop, Sliders, Sparkles, Type } from 'lucide';
import type { IconInput } from 'morphicons/react';
import { MorphIcon } from '@/components/ui/morph-icon';

export interface FutureCatalogItem {
  code?: string;
  label: string;
  hint: string;
  icon?: IconInput;
  status?: string;
}

const LANDING_TYPES: FutureCatalogItem[] = [
  { code: 'LP-001', label: 'SaaS / Software', hint: 'Aplicaciones, plataformas digitales, módulos, demos y planes.', icon: Monitor },
  { code: 'LP-002', label: 'Corporativa / Institucional', hint: 'Presentación organizacional, historia, equipo, sedes y contacto.', icon: LayoutTemplate, status: 'Base actual' },
  { code: 'LP-003', label: 'E-commerce / Producto', hint: 'Catálogo comercial, características, precios y compra.' },
  { code: 'LP-004', label: 'Portfolio / Personal', hint: 'Proyectos, trayectoria profesional, agencias y casos.' },
  { code: 'LP-005', label: 'Captación (Lead Generation)', hint: 'Formularios de consulta, solicitudes de información y registros.' },
  { code: 'LP-006', label: 'Educativa', hint: 'Colegios, institutos, programas académicos, grados y admisión.', icon: Sparkles, status: 'Base actual' },
  { code: 'LP-007', label: 'Eventos', hint: 'Congresos, talleres, ferias, ponentes, agenda e inscripción.' },
  { code: 'LP-008', label: 'Servicios / Negocios locales', hint: 'Atención presencial, horarios, sedes, mapa y contacto.' },
  { code: 'LP-009', label: 'Lanzamiento / Coming Soon', hint: 'Anuncio de nuevas sedes o programas, cuenta regresiva y pre-registro.' },
  { code: 'LP-010', label: 'ONG / Iniciativas sociales', hint: 'Proyectos comunitarios, impacto social, becas y voluntariado.' },
  { code: 'LP-011', label: 'Marca personal', hint: 'Perfil directivo, docente o académico y publicaciones.' },
  { code: 'LP-012', label: 'Campaña', hint: 'Campañas específicas de matrícula, becas o admisión anual.', icon: Compass },
  { code: 'LP-013', label: 'Infraestructura / Campus', hint: 'Presentación de locales, laboratorios e instalaciones.' },
  { code: 'LP-014', label: 'Hospitalidad / Residencias', hint: 'Alojamiento estudiantil, servicios y bienestar.' },
  { code: 'LP-015', label: 'Salud / Psicopedagogía', hint: 'Servicios médicos, bienestar estudiantil y atención especializada.' },
];

const HERO_VARIANTS: FutureCatalogItem[] = [
  { code: 'HERO-001', label: 'Centrado', hint: 'Título, descripción y botones al centro; imagen inferior opcional.', icon: Type },
  { code: 'HERO-002', label: 'Dividido (Split)', hint: 'Texto y acciones a un lado, imagen o composición al otro.', icon: Columns2, status: 'Disponible' },
  { code: 'HERO-003', label: 'Fondo completo', hint: 'Imagen de fondo con textos y destacados superpuestos.', icon: PanelTop, status: 'Disponible' },
  { code: 'HERO-004', label: 'Video Hero', hint: 'Video institucional de fondo o integrado en portada.', icon: Monitor },
  { code: 'HERO-005', label: 'Muestra de plataforma', hint: 'Captura del sistema o aula virtual como protagonista.' },
  { code: 'HERO-006', label: 'Tipográfico', hint: 'Titulares de gran escala y composición editorial.' },
  { code: 'HERO-007', label: 'Por capas (Layered)', hint: 'Imágenes, tarjetas e indicadores flotantes superpuestos.' },
  { code: 'HERO-008', label: 'Diagonal', hint: 'Corte diagonal entre contenido e imagen.' },
  { code: 'HERO-009', label: 'Degradado', hint: 'Fondos degradados de marca y formas decorativas.' },
  { code: 'HERO-010', label: 'Inmersivo', hint: 'Imagen panorámica protagonista con contenido integrado.' },
  { code: 'HERO-011', label: 'Minimalista', hint: 'Composición limpia sin recarga visual.' },
  { code: 'HERO-012', label: 'Dividido asimétrico', hint: 'Dos columnas con proporciones distintas.' },
  { code: 'HERO-013', label: 'Pantalla completa', hint: 'Portada a alto completo de pantalla.' },
  { code: 'HERO-014', label: 'Editorial', hint: 'Portada estilo publicación institucional.' },
  { code: 'HERO-015', label: 'Interactivo', hint: 'Conmutadores o selectores dinámicos en portada.' },
];

const HERO_PROPERTIES = [
  'Layout',
  'Altura y ancho',
  'Alineación horizontal y vertical',
  'Posición del contenido',
  'Imagen principal',
  'Imagen secundaria',
  'Video',
  'Overlay (ninguno / oscuro / claro / degradado)',
  'Color de fondo',
  'Gradiente',
  'Tipografía y tamaño de títulos',
  'Espaciado (padding / gap / márgenes)',
  'Botones CTA (uno / dos / múltiples)',
  'Elementos decorativos y flotantes',
  'Animaciones',
  'Visibilidad de elementos',
  'Configuración responsive móvil',
];

const TOKEN_GROUPS: Array<{ title: string; items: string[] }> = [
  { title: '7.1 Paleta semántica extendida', items: ['Secondary', 'Background', 'Surface', 'Text Primary', 'Text Secondary', 'Border', 'Success', 'Warning', 'Error'] },
  { title: '7.2 Sistema tipográfico', items: ['Familia tipográfica', 'Escala de títulos', 'Escala de cuerpo', 'Peso (Font Weight)', 'Interlineado', 'Espaciado de letras', 'Alineación'] },
  { title: '7.3 Escala de espaciados', items: ['Padding', 'Margin', 'Gap', 'Espaciado entre secciones', 'Ancho y padding de contenedor'] },
  { title: '7.4 Superficie, grillas y movimiento', items: ['Border Radius', 'Sombras', 'Breakpoints', 'Z-Index', 'Transiciones', 'Duración de animaciones'] },
];

const CUSTOMIZATION_LEVELS: FutureCatalogItem[] = [
  { code: 'Nivel 1', label: 'Básico', hint: 'Textos, imágenes, colores y botones.', icon: Type, status: 'Activo hoy' },
  { code: 'Nivel 2', label: 'Intermedio', hint: 'Layouts, variantes, orden y espaciado.', icon: LayoutTemplate, status: 'Parcial hoy' },
  { code: 'Nivel 3', label: 'Avanzado', hint: 'Posicionamiento, overlays, responsive, dimensiones y propiedades adicionales.', icon: Sliders },
];

// Reusable pill marking future builder capabilities without affecting form state
export const ComingSoonBadge = (): JSX.Element => <span className="pill bg-secondary text-muted-foreground">Próximamente</span>;

// Pure presentational card for disabled future catalog options; never mutates SiteValues
export const FutureCatalogCard = ({ item }: { item: FutureCatalogItem }): JSX.Element => (
  <button
    type="button"
    disabled
    aria-disabled="true"
    className="flex cursor-not-allowed flex-col items-start gap-1.5 rounded-xl border border-dashed border-border bg-surface/60 p-3.5 text-left opacity-70"
  >
    <span className="flex w-full items-start justify-between gap-2">
      <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
        {item.icon && <MorphIcon icon={item.icon} size={14} />}
        <span>{item.label}</span>
      </span>
      <span className="flex shrink-0 items-center gap-1">
        {item.code && <span className="font-mono text-[10px] text-muted-foreground">{item.code}</span>}
        {item.status && <span className="pill bg-brand-soft text-brand">{item.status}</span>}
      </span>
    </span>
    <span className="text-xs leading-5 text-muted-foreground">{item.hint}</span>
  </button>
);

// Disabled chip strip for future configurable properties and tokens
export const FutureChipList = ({ label, items }: { label: string; items: string[] }): JSX.Element => (
  <div className="space-y-2 rounded-xl border border-dashed border-border bg-surface/40 p-3.5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-xs font-semibold text-foreground">{label}</p>
      <ComingSoonBadge />
    </div>
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <button
          key={item}
          type="button"
          disabled
          aria-disabled="true"
          className="cursor-not-allowed rounded-full border border-border bg-background/70 px-2.5 py-1 text-[11px] font-medium text-muted-foreground opacity-70"
        >
          {item}
        </button>
      ))}
    </div>
  </div>
);

// Sub-block for Design System tokens (§7) and customization levels inside the brand section
export const SiteFutureTokensStrip = (): JSX.Element => (
  <div className="space-y-4 rounded-xl border border-dashed border-border bg-surface/50 p-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h3 className="text-sm font-semibold text-foreground">Design System extendido y niveles de personalización</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">Tokens globales que consumirán todas las variantes de secciones y héroes.</p>
      </div>
      <ComingSoonBadge />
    </div>
    <div className="grid gap-3 md:grid-cols-2">
      {TOKEN_GROUPS.map((group) => (
        <FutureChipList key={group.title} label={group.title} items={group.items} />
      ))}
    </div>
    <div className="grid gap-2.5 sm:grid-cols-3">
      {CUSTOMIZATION_LEVELS.map((level) => (
        <FutureCatalogCard key={level.label} item={level} />
      ))}
    </div>
  </div>
);

// Complete taxonomy of all 15 landing page types (LP-001..LP-015), visible and disabled
export const SiteFutureLandingTypes = (): JSX.Element => (
  <div className="space-y-4">
    <fieldset disabled className="space-y-3">
      <legend className="text-xs font-medium text-muted-foreground">15 categorías funcionales definidas en el estándar (LP-001 a LP-015). Hoy las instituciones publican con base Corporativa / Educativa.</legend>
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {LANDING_TYPES.map((item) => (
          <FutureCatalogCard key={item.code ?? item.label} item={item} />
        ))}
      </div>
    </fieldset>
  </div>
);

// Complete Hero Section Library (HERO-001..HERO-015) plus all 17 editable Hero properties, visible and disabled
export const SiteFutureHeroLibrary = (): JSX.Element => (
  <div className="space-y-5">
    <fieldset disabled className="space-y-3">
      <legend className="text-xs font-medium text-muted-foreground">15 composiciones de portada (HERO-001 a HERO-015) desacopladas del tipo de landing. Las marcadas «Disponible» ya se eligen en «Estilo y composición activa › Tipo de portada».</legend>
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {HERO_VARIANTS.map((item) => (
          <FutureCatalogCard key={item.code ?? item.label} item={item} />
        ))}
      </div>
    </fieldset>
    <FutureChipList label="Propiedades editables del Hero (§2.1 y §3.2)" items={HERO_PROPERTIES} />
  </div>
);
