'use client';

import type { JSX } from 'react';
import { ComingSoonBadge, FutureCatalogCard, FutureChipList, type FutureCatalogItem } from './site-future-architecture';

const LAYOUT_CATALOG: FutureCatalogItem[] = [
  { code: 'LAY-001', label: 'Una columna', hint: 'Contenido vertical en flujo continuo.' },
  { code: 'LAY-002', label: 'Dos columnas', hint: 'Dos bloques paralelos.', status: 'Usado hoy' },
  { code: 'LAY-003', label: 'Tres columnas', hint: 'Tres tarjetas o bloques por fila.' },
  { code: 'LAY-004', label: 'Cuatro columnas', hint: 'Cuatro elementos compactos por fila.' },
  { code: 'LAY-005', label: 'Cuadrícula (Grid)', hint: 'Grilla uniforme y balanceada.', status: 'Usado hoy' },
  { code: 'LAY-006', label: 'Masonry', hint: 'Cuadrícula asimétrica de alturas variables.' },
  { code: 'LAY-007', label: 'Bento Grid', hint: 'Mosaico de tarjetas con distintos tamaños.', status: 'Usado hoy' },
  { code: 'LAY-008', label: 'Pantalla dividida (Split)', hint: 'División en dos zonas a ancho completo.' },
  { code: 'LAY-009', label: 'Alternado', hint: 'Filas con imagen y texto alternados.' },
  { code: 'LAY-010', label: 'Ancho completo', hint: 'Contenido extendido de borde a borde.' },
  { code: 'LAY-011', label: 'Carrusel', hint: 'Elementos desplazables horizontalmente.' },
  { code: 'LAY-012', label: 'Línea de tiempo', hint: 'Distribución cronológica o de pasos.', status: 'Usado hoy' },
  { code: 'LAY-013', label: 'Superpuesto', hint: 'Elementos y tarjetas en capas superpuestas.' },
  { code: 'LAY-014', label: 'Barra lateral (Sidebar)', hint: 'Contenido principal con columna lateral.' },
  { code: 'LAY-015', label: 'Asimétrico', hint: 'Columnas de proporciones variables.' },
  { code: 'LAY-016', label: 'Apilado (Stacked)', hint: 'Bloques apilados verticalmente.' },
  { code: 'LAY-017', label: 'Revista (Magazine)', hint: 'Composición editorial multi-columna.' },
  { code: 'LAY-018', label: 'Tarjetas flotantes', hint: 'Tarjetas elevadas sobre fondo.' },
];

const LAYOUT_PROPERTIES = [
  'Número de columnas',
  'Número de filas',
  'Proporción de columnas',
  'Gap horizontal y vertical',
  'Alineación',
  'Distribución',
  'Ancho máximo',
  'Altura mínima',
  'Padding y margen',
  'Posición y orden',
  'Comportamiento responsive',
];

const SECTION_CATEGORIES: Array<{ id: string; title: string; items: FutureCatalogItem[] }> = [
  {
    id: '5.1',
    title: '5.1 Navegación (Navbar)',
    items: [
      { label: 'Navbar transparente', hint: 'Superpuesta al Hero al inicio de la página.' },
      { label: 'Navbar sólida', hint: 'Barra superior fija con fondo sólido.', status: 'Base actual' },
      { label: 'Navbar flotante', hint: 'Contenedor redondeado flotante con sombra.' },
      { label: 'Navbar minimalista', hint: 'Logo y accesos esenciales.' },
      { label: 'Navbar con mega menú', hint: 'Desplegable amplio por niveles y programas.' },
      { label: 'Navbar lateral', hint: 'Menú lateral fijo para portales extensos.' },
      { label: 'Navbar con CTA', hint: 'Botón destacado de matrícula o ingreso.' },
      { label: 'Navbar responsive', hint: 'Menú móvil dedicado (drawer / sheet).' },
    ],
  },
  {
    id: '5.2',
    title: '5.2 Presentación',
    items: [
      { label: 'Hero', hint: '15 variantes de portada principal.', status: 'Activa hoy' },
      { label: 'Introducción', hint: 'Bloque de bienvenida y propuesta de valor.' },
      { label: 'Presentación institucional', hint: 'Identidad, misión, visión y reseña.' },
      { label: 'Mensaje principal', hint: 'Declaración destacada de la dirección.' },
      { label: 'Historia de la organización', hint: 'Trayectoria e hitos de la institución.' },
    ],
  },
  {
    id: '5.3',
    title: '5.3 Servicios, oferta académica y productos',
    items: [
      { label: 'Services Grid / Formas de atención', hint: 'Grilla, tarjetas, alternado o listado.', status: 'Activa hoy' },
      { label: 'Services List', hint: 'Lista detallada de servicios educativos.' },
      { label: 'Product / Program Grid', hint: 'Niveles, ciclos o programas de estudio.', status: 'Activa hoy' },
      { label: 'Product Showcase', hint: 'Muestra destacada de aula virtual o campus.' },
      { label: 'Feature Cards', hint: 'Tarjetas de características (Bento, columnas, tarjetas).' },
      { label: 'Feature Comparison', hint: 'Tabla comparativa de modalidades o planes.' },
      { label: 'Product Categories', hint: 'Agrupación por niveles o áreas académicas.' },
      { label: 'Integrations', hint: 'Ecosistema de herramientas y plataformas.' },
    ],
  },
  {
    id: '5.4',
    title: '5.4 Información y contenido',
    items: [
      { label: 'About Us (Nosotros)', hint: 'Quiénes somos y propósito educativo.' },
      { label: 'Benefits (Beneficios)', hint: 'Lista, tarjetas, mosaico o íconos.', status: 'Activa hoy' },
      { label: 'Statistics (Estadísticas)', hint: 'Contadores, métricas e indicadores clave.' },
      { label: 'Process (Proceso / Matrícula)', hint: 'Timeline, pasos o diagrama.', status: 'Activa hoy' },
      { label: 'Timeline', hint: 'Línea de tiempo cronológica.' },
      { label: 'Team (Equipo)', hint: 'Grid, perfiles y tarjetas de docentes/directivos.' },
      { label: 'Projects (Proyectos)', hint: 'Portfolio, galería y proyectos estudiantiles.' },
      { label: 'Portfolio', hint: 'Muestra curada de trabajos o logros.' },
      { label: 'Case Studies', hint: 'Casos de éxito e historias documentadas.' },
      { label: 'Partners (Aliados)', hint: 'Convenios e instituciones colaboradoras.' },
      { label: 'Certifications', hint: 'Acreditaciones, licencias y reconocimientos.' },
    ],
  },
  {
    id: '5.5',
    title: '5.5 Prueba social',
    items: [
      { label: 'Testimonials (Testimonios)', hint: 'Carrusel, tarjetas o citas de familias/egresados.' },
      { label: 'Reviews (Reseñas)', hint: 'Opiniones verificadas de la comunidad.' },
      { label: 'Customer Logos', hint: 'Carrusel, fila o cuadrícula de logos.' },
      { label: 'Success Stories', hint: 'Casos de egresados e ingresos destacados.' },
      { label: 'Ratings', hint: 'Valoraciones con puntuación.' },
      { label: 'Client Showcase', hint: 'Muestra destacada de comunidad.' },
    ],
  },
  {
    id: '5.6',
    title: '5.6 Conversión',
    items: [
      { label: 'CTA Banner (Llamado final)', hint: 'Franja de cierre con acciones principales.', status: 'Activa hoy' },
      { label: 'CTA Split', hint: 'Llamado a la acción en dos columnas.' },
      { label: 'Pricing Table (Planes / Pensiones)', hint: 'Tabla, tarjetas y planes de matrícula.' },
      { label: 'Contact Form', hint: 'Formulario de consultas integrado en portada.' },
      { label: 'Newsletter', hint: 'Suscripción a boletines y comunicados.' },
      { label: 'Lead Form', hint: 'Captación directa de postulantes.' },
      { label: 'Download Section', hint: 'Descarga de prospecto, reglamento o guía.' },
      { label: 'Registration Section', hint: 'Bloque de preinscripción o eventos.' },
    ],
  },
  {
    id: '5.7',
    title: '5.7 Contenido complementario y cierre',
    items: [
      { label: 'Gallery (Galería)', hint: 'Masonry, mosaico o carrusel de fotos.' },
      { label: 'Video Section', hint: 'Video institucional embebido.' },
      { label: 'FAQ (Preguntas frecuentes)', hint: 'Acordeón, dos columnas o lista simple.', status: 'Activa hoy' },
      { label: 'Blog Preview (Noticias)', hint: 'Vista previa de publicaciones.', status: 'En /news' },
      { label: 'Map (Mapa)', hint: 'Mapa interactivo de ubicación.', status: 'En /contact' },
      { label: 'Location (Ubicación)', hint: 'Sedes, horarios y referencias.' },
      { label: 'Social Links', hint: 'Enlaces a redes sociales de la institución.' },
      { label: 'Footer (Pie de página)', hint: 'Multicolumna, minimalista o completo.', status: 'Base actual' },
    ],
  },
];

const RESPONSIVE_CAPABILITIES = [
  'Configuración independiente Desktop · Tablet · Mobile',
  'Cambio de columnas por breakpoint',
  'Reordenamiento de elementos',
  'Ocultamiento de elementos secundarios',
  'Ajuste tipográfico por pantalla',
  'Cambio de alineación',
  'Ajuste y recorte de imágenes',
  'Cambio de posición de elementos',
  'Reducción de espaciados',
  'Comportamiento de navegación móvil',
];

const ASSET_CAPABILITIES = [
  'Imagen principal y secundaria',
  'Imagen de fondo y decorativa',
  'Imagen de tarjetas',
  'Video institucional',
  'Iconos e ilustraciones',
  'Recursos SVG',
  'Metadatos: ID, URL, alt, dimensiones, formato y recorte',
];

const EDITOR_CAPABILITIES = [
  'Editor visual Drag & Drop (Biblioteca · Vista previa · Propiedades)',
  'Crear, añadir, eliminar, duplicar y reordenar secciones',
  'Cambiar variantes y layouts sin perder contenido compatible',
  'Borradores, publicación de versiones e historial con recuperación',
  'Versionamiento y migración de esquemas',
  'Previsualización mediante enlaces privados',
  'Publicación programada',
  'Biblioteca de plantillas y bloques comunitarios',
  'Generación asistida por IA',
  'Animaciones avanzadas',
  'Formularios, analítica y A/B Testing',
  'SEO configurable y soporte multi-idioma',
];

// Complete Layout Library (LAY-001..LAY-018) and layout properties, visible and disabled
export const SiteFutureLayoutLibrary = (): JSX.Element => (
  <div className="space-y-5">
    <fieldset disabled className="space-y-3">
      <legend className="text-xs font-medium text-muted-foreground">18 distribuciones reutilizables (LAY-001 a LAY-018) aplicables a cualquier sección.</legend>
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {LAYOUT_CATALOG.map((item) => (
          <FutureCatalogCard key={item.code ?? item.label} item={item} />
        ))}
      </div>
    </fieldset>
    <FutureChipList label="Propiedades configurables de Layout (§4.2)" items={LAYOUT_PROPERTIES} />
  </div>
);

// Complete Section Library grouped in all 7 standard categories (§5.1–§5.7), visible and disabled
export const SiteFutureSectionLibrary = (): JSX.Element => (
  <div className="space-y-6">
    {SECTION_CATEGORIES.map((category) => (
      <fieldset key={category.id} disabled className="space-y-3">
        <legend className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
          {category.title}
          <ComingSoonBadge />
        </legend>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {category.items.map((item) => (
            <FutureCatalogCard key={`${category.id}-${item.label}`} item={item} />
          ))}
        </div>
      </fieldset>
    ))}
  </div>
);

// Remaining standard modules: Responsive engine (§8), Asset Manager (§12), Editor/Versioning/Extensibility (§11, §14, §15)
export const SiteFuturePlatformCapabilities = (): JSX.Element => (
  <div className="space-y-4">
    <FutureChipList label="8. Motor Responsive por dispositivo (Desktop · Tablet · Mobile)" items={RESPONSIVE_CAPABILITIES} />
    <FutureChipList label="12. Gestión de imágenes y recursos (Asset Library)" items={ASSET_CAPABILITIES} />
    <FutureChipList label="11 / 14 / 15. Editor visual, versionamiento y extensibilidad" items={EDITOR_CAPABILITIES} />
  </div>
);
