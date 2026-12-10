// "Nosotros" page (Configuración › Sitio web › Nosotros, design.about) and the public header (design.header): menu order,
// hidden links and the colors of the site buttons. Pure functions shared by the panel and the public site. A site that
// never configured them has neither: no /about page, and the header looks exactly as before

export type SiteAboutKind = 'intro' | 'advantages' | 'registry' | 'mission' | 'gallery' | 'modalities' | 'schedule' | 'partners' | 'cta';

// Same shapes as the gRPC SiteAboutPage / SiteAboutSection / SiteAboutItem, so the form sends them as they are
export interface SiteAboutItem {
  title: string;
  text: string;
  value: string;
  icon: string;
  imageUrl: string;
  href: string;
  tag: string;
}

export interface SiteAboutSection {
  kind: SiteAboutKind;
  enabled: boolean;
  navLabel: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  body: string;
  imageUrl: string;
  items: SiteAboutItem[];
  ctaLabel: string;
  ctaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  // Highlighted sentence with a side bar; *asterisks* mark words in the brand color
  lead: string;
  // Check list of short sentences
  bullets: string[];
  // Overlay of the block's picture and its optional round seal
  imageCaption: SiteAboutImageCaption;
  // Side timeline next to the picture (value = year)
  sideTitle: string;
  sideItems: SiteAboutItem[];
  // Background; '' alternates light and tinted
  tone: SiteAboutTone;
  // Featured card: text next to the block's picture (advantages)
  feature: SiteAboutFeature;
}

export type SiteAboutTone = '' | 'light' | 'alt' | 'dark';

export interface SiteAboutImageCaption {
  tag: string;
  title: string;
  text: string;
  badge: string;
  badgeNote: string;
}

export interface SiteAboutFeature {
  eyebrow: string;
  title: string;
  text: string;
  bullets: string[];
  linkLabel: string;
  linkHref: string;
}

// Style of a button of the in-page bar (its tag)
export type SiteAboutActionTone = 'primary' | 'secondary' | 'gold';

export interface SiteAboutPage {
  enabled: boolean;
  navLabel: string;
  badge: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  sections: SiteAboutSection[];
  showSubnav: boolean;
  // Small line above the cover title
  kicker: string;
  // Chips under the subtitle: value + title
  stats: SiteAboutItem[];
  ctaLabel: string;
  ctaHref: string;
  // Empty destination: WhatsApp
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  // Round photos of the cover card and its caption
  peopleImages: string[];
  peopleCaption: string;
  // Buttons at the end of the in-page bar: title = label, href, tag = tone
  subnavActions: SiteAboutItem[];
}

// Menu links of an institution's header, in their default order
export type SiteHeaderNavKey = 'modalities' | 'structure' | 'enrollment' | 'faq' | 'about' | 'news' | 'contact';

export interface SiteHeaderStyle {
  navOrder: SiteHeaderNavKey[];
  navHidden: SiteHeaderNavKey[];
  // #rrggbb or empty (brand / theme)
  buttonBg: string;
  buttonText: string;
  secondaryBg: string;
  secondaryText: string;
}

// Same limits as lt-edu-api (domain.MaxSiteAbout*)
export const SITE_ABOUT_LIMITS = { sections: 16, items: 24, bullets: 12, stats: 6, people: 6, actions: 3 } as const;

export const SITE_ABOUT_TONES: Array<{ key: SiteAboutTone; label: string }> = [
  { key: '', label: 'Automático (alterna)' },
  { key: 'light', label: 'Claro' },
  { key: 'alt', label: 'Tono suave' },
  { key: 'dark', label: 'Oscuro de marca' },
];

export const SITE_ABOUT_ACTION_TONES: Array<{ key: SiteAboutActionTone; label: string }> = [
  { key: 'primary', label: 'Principal' },
  { key: 'secondary', label: 'Secundario' },
  { key: 'gold', label: 'Dorado' },
];

export const SITE_HEADER_NAV_KEYS: SiteHeaderNavKey[] = ['modalities', 'structure', 'enrollment', 'faq', 'about', 'news', 'contact'];

// Panel names of the menu links (the public label may differ by kind of institution)
export const SITE_HEADER_NAV_LABELS: Record<SiteHeaderNavKey, string> = {
  modalities: 'Modalidades',
  structure: 'Niveles / estructura',
  enrollment: 'Matrícula / admisión',
  faq: 'Preguntas',
  about: 'Nosotros',
  news: 'Comunicados',
  contact: 'Contacto',
};

// What each block kind is for and which item fields its editor shows
export interface SiteAboutKindInfo {
  key: SiteAboutKind;
  label: string;
  hint: string;
  // Default in-page bar label and anchor id
  nav: string;
  anchor: string;
  // Item fields the editor offers for this kind (empty: no items)
  itemFields: Array<keyof SiteAboutItem>;
  itemLabel: string;
  hasImage: boolean;
  hasBody: boolean;
  hasCtas: boolean;
  // Richer parts the editor offers for this kind
  extras: Array<'lead' | 'bullets' | 'caption' | 'side' | 'feature'>;
  imageLabel: string;
}

export const SITE_ABOUT_KINDS: SiteAboutKindInfo[] = [
  { key: 'intro', label: 'Institución', hint: 'Presentación: texto destacado, párrafos, lista de checks, foto con leyenda, cifras y línea de tiempo.', nav: 'Institución', anchor: 'institucion', itemFields: ['value', 'title'], itemLabel: 'Cifra', hasImage: true, hasBody: true, hasCtas: false, extras: ['lead', 'bullets', 'caption', 'side'], imageLabel: 'Foto del bloque' },
  { key: 'advantages', label: 'Ventajas', hint: 'Tarjeta destacada con foto y sello (N.º 1…) y tarjetas con ícono o foto.', nav: 'Ventajas', anchor: 'ventajas', itemFields: ['icon', 'imageUrl', 'title', 'text'], itemLabel: 'Ventaja', hasImage: true, hasBody: false, hasCtas: false, extras: ['feature', 'caption'], imageLabel: 'Foto de la tarjeta destacada' },
  { key: 'registry', label: 'Registro oficial', hint: 'Tabla de datos verificables (código modular, resolución, UGEL…) y tarjeta de autorización con botón de verificación.', nav: 'MINEDU', anchor: 'registro', itemFields: ['title', 'value'], itemLabel: 'Dato', hasImage: true, hasBody: true, hasCtas: true, extras: [], imageLabel: 'Logo de la entidad (opcional)' },
  { key: 'mission', label: 'Misión y visión', hint: 'Tarjetas de misión, visión y valores, con ícono o foto.', nav: 'Misión', anchor: 'mision', itemFields: ['icon', 'imageUrl', 'title', 'text'], itemLabel: 'Tarjeta', hasImage: true, hasBody: false, hasCtas: false, extras: ['bullets'], imageLabel: 'Foto del bloque (opcional)' },
  { key: 'gallery', label: 'Galería', hint: 'Fotos de la sede, clases y ceremonias. Puedes subir varias a la vez.', nav: 'Galería', anchor: 'galeria', itemFields: ['imageUrl', 'title'], itemLabel: 'Foto', hasImage: false, hasBody: false, hasCtas: false, extras: [], imageLabel: '' },
  { key: 'modalities', label: 'Modalidades', hint: 'Tarjetas con foto, etiqueta, ícono, título, texto y enlace.', nav: 'Modalidades', anchor: 'modalidades', itemFields: ['imageUrl', 'tag', 'icon', 'title', 'text', 'href'], itemLabel: 'Modalidad', hasImage: false, hasBody: false, hasCtas: false, extras: [], imageLabel: '' },
  { key: 'schedule', label: 'Horarios y contacto', hint: 'Filas de horario, mapa de la sede y tarjeta de contacto con foto.', nav: 'Horarios', anchor: 'horarios', itemFields: ['title', 'value'], itemLabel: 'Horario', hasImage: true, hasBody: false, hasCtas: true, extras: [], imageLabel: 'Foto de la sede (opcional)' },
  { key: 'partners', label: 'Autorizaciones y convenios', hint: 'Logos o íconos de entidades que autorizan o con las que hay convenio.', nav: 'Convenios', anchor: 'convenios', itemFields: ['imageUrl', 'icon', 'title', 'tag', 'href'], itemLabel: 'Entidad', hasImage: false, hasBody: false, hasCtas: false, extras: [], imageLabel: '' },
  { key: 'cta', label: 'Llamado a la acción', hint: 'Franja final con título, dos botones y foto de fondo opcional.', nav: 'Matrícula', anchor: 'matricular', itemFields: [], itemLabel: '', hasImage: true, hasBody: false, hasCtas: true, extras: [], imageLabel: 'Foto de fondo (opcional)' },
];

export const aboutKindInfo = (kind: SiteAboutKind): SiteAboutKindInfo => SITE_ABOUT_KINDS.find((k) => k.key === kind) ?? SITE_ABOUT_KINDS[0];

export const emptyAboutItem = (): SiteAboutItem => ({ title: '', text: '', value: '', icon: '', imageUrl: '', href: '', tag: '' });

const item = (patch: Partial<SiteAboutItem>): SiteAboutItem => ({ ...emptyAboutItem(), ...patch });

export const emptyImageCaption = (): SiteAboutImageCaption => ({ tag: '', title: '', text: '', badge: '', badgeNote: '' });
export const emptyFeature = (): SiteAboutFeature => ({ eyebrow: '', title: '', text: '', bullets: [], linkLabel: '', linkHref: '' });

// A page with nothing configured: the form's starting point
export const emptyAboutPage = (): SiteAboutPage => ({
  enabled: false,
  navLabel: '',
  badge: '',
  title: '',
  subtitle: '',
  imageUrl: '',
  sections: [],
  showSubnav: true,
  kicker: '',
  stats: [],
  ctaLabel: '',
  ctaHref: '',
  secondaryCtaLabel: '',
  secondaryCtaHref: '',
  peopleImages: [],
  peopleCaption: '',
  subnavActions: [],
});

// A new block of a kind with empty texts (the public page falls back to the kind's label)
export const emptyAboutSection = (kind: SiteAboutKind): SiteAboutSection => ({
  kind,
  enabled: true,
  navLabel: '',
  eyebrow: '',
  title: '',
  subtitle: '',
  body: '',
  imageUrl: '',
  items: [],
  ctaLabel: '',
  ctaHref: '',
  secondaryCtaLabel: '',
  secondaryCtaHref: '',
  lead: '',
  bullets: [],
  imageCaption: emptyImageCaption(),
  sideTitle: '',
  sideItems: [],
  tone: '',
  feature: emptyFeature(),
});

const section = (kind: SiteAboutKind, patch: Partial<SiteAboutSection>): SiteAboutSection => ({ ...emptyAboutSection(kind), ...patch });

// Suggested page, modeled on a complete CEBA "Nosotros" page: every block on, with editable sample texts
export const buildDefaultAboutPage = (name: string): SiteAboutPage => ({
  ...emptyAboutPage(),
  enabled: true,
  navLabel: 'Nosotros',
  badge: 'Autorizado por MINEDU',
  kicker: 'Conócenos',
  title: name || 'Tu institución',
  subtitle: 'Educación de calidad, flexible y con certificado oficial. Más de *10 años* formando estudiantes.',
  stats: [item({ value: '2,000+', title: 'egresados' }), item({ value: '10+', title: 'años' }), item({ value: '4', title: 'modalidades' })],
  ctaLabel: 'Matricúlate ahora',
  ctaHref: '/contact',
  // An empty destination opens the institution's WhatsApp chat
  secondaryCtaLabel: 'Consultar',
  secondaryCtaHref: '',
  peopleCaption: 'Egresados con certificado oficial',
  showSubnav: true,
  subnavActions: [item({ title: 'Sé socio', href: '/contact', tag: 'gold' }), item({ title: 'Verificar MINEDU', href: '#registro', tag: 'secondary' })],
  sections: [
    section('intro', {
      eyebrow: 'Quiénes somos',
      title: 'Educación alternativa con respaldo oficial',
      lead: 'Más de *10 años* formando jóvenes y adultos que completan su secundaria con flexibilidad, prestigio y un certificado oficial.',
      body: 'Somos una institución autorizada por el Ministerio de Educación. Ofrecemos modalidades presencial, semipresencial y virtual, con turnos de mañana, tarde y noche.\n\nNuestro equipo docente está especializado en educación de adultos y te acompaña en cada curso.',
      bullets: ['Certificado oficial', 'Mayores de 18: completa en menos tiempo', 'Clases virtuales en vivo y plataforma moderna', 'Atención lunes a domingo'],
      imageCaption: { ...emptyImageCaption(), tag: 'Comunidad', title: 'Educación que transforma vidas', text: 'Jóvenes y adultos que completan su secundaria con orgullo.' },
      sideTitle: 'Nuestra trayectoria',
      sideItems: [
        item({ value: '2014', title: 'Fundación', text: 'Inicio de la trayectoria educativa.' }),
        item({ value: '2018', title: 'Expansión virtual', text: 'Plataforma digital y clases en vivo.' }),
        item({ value: '2022', title: 'Alcance nacional', text: 'Estudiantes en todo el país y el extranjero.' }),
        item({ value: '2026', title: 'Referente regional', text: 'Varias modalidades y miles de egresados.' }),
      ],
    }),
    section('advantages', {
      eyebrow: 'Por qué elegirnos',
      title: 'La institución que marca la diferencia',
      subtitle: 'Ventajas que nos posicionan como referente en educación alternativa.',
      tone: 'alt',
      imageCaption: { ...emptyImageCaption(), badge: 'N.º 1', badgeNote: 'de la región' },
      feature: {
        eyebrow: 'Líder en educación virtual',
        title: `${name || 'Nuestra institución'} · referente regional`,
        text: 'Trayectoria, plataforma virtual moderna, *miles de egresados certificados* y modalidades con respaldo oficial.',
        bullets: ['Docentes especializados', 'Atención lunes a domingo', 'Certificado válido a nivel nacional'],
        linkLabel: 'Verificar autorización MINEDU',
        linkHref: '#registro',
      },
      items: [
        item({ icon: 'book', title: 'Varias modalidades', text: 'Presencial, semipresencial y virtual.' }),
        item({ icon: 'badge-check', title: 'Certificado oficial', text: 'Válido para continuar estudios superiores.' }),
        item({ icon: 'users', title: 'Docentes expertos', text: 'Acompañamiento cercano en cada curso.' }),
        item({ icon: 'globe', title: 'Convenios', text: 'Alianzas con instituciones aliadas.' }),
      ],
    }),
    section('registry', {
      eyebrow: 'Autorización oficial',
      title: 'Registro verificable en MINEDU',
      subtitle: 'Institución debidamente inscrita en el padrón ESCALE del Ministerio de Educación del Perú.',
      body: 'Institución autorizada',
      items: [
        item({ title: 'Código modular', value: '0000000' }),
        item({ title: 'Nombre oficial', value: name.toUpperCase() }),
        item({ title: 'Resolución', value: 'R.D. N.° 0000-0000' }),
        item({ title: 'Gestión', value: 'Privada' }),
        item({ title: 'UGEL', value: '' }),
        item({ title: 'Atención', value: 'Lunes a domingo' }),
      ],
      // Empty destination: the ESCALE record of the "Código modular" row
      ctaLabel: 'Verificar en ESCALE',
      ctaHref: '',
    }),
    section('mission', {
      eyebrow: 'Nuestro propósito',
      title: 'Misión y visión',
      items: [
        item({ icon: 'heart', title: 'Misión', text: 'Brindar educación inclusiva y de calidad que permita a cada estudiante culminar sus estudios y mejorar su futuro.' }),
        item({ icon: 'star', title: 'Visión', text: 'Ser la institución referente en educación flexible de la región, reconocida por sus resultados y su cercanía.' }),
        item({ icon: 'shield', title: 'Valores', text: 'Respeto, responsabilidad, perseverancia y compromiso con la comunidad.' }),
      ],
    }),
    section('gallery', { eyebrow: 'Nuestra comunidad', title: 'Momentos que nos definen', subtitle: 'Graduaciones, logros y la experiencia real de estudiar con nosotros.', tone: 'dark' }),
    section('modalities', {
      eyebrow: 'Formas de estudio',
      title: 'Elige tu modalidad ideal',
      subtitle: 'Varios caminos con el mismo certificado oficial.',
      items: [
        item({ tag: 'Sede física', icon: 'landmark', title: 'Presencial', text: 'Clases en nuestra sede.', href: '/contact' }),
        item({ tag: 'Híbrido', icon: 'book', title: 'Semipresencial', text: 'Presencial + virtual combinado.', href: '/contact' }),
        item({ tag: 'En vivo', icon: 'video', title: 'Virtual con docentes', text: 'Clases en vivo por videoconferencia.', href: '/contact' }),
        item({ tag: 'Flexible', icon: 'laptop', title: 'Virtual exclusivo', text: 'A tu ritmo, plataforma 24/7.', href: '/contact' }),
      ],
    }),
    section('schedule', {
      eyebrow: 'Disponibilidad',
      title: 'Horarios y contacto',
      subtitle: 'Atención presencial, virtual, por WhatsApp y aula digital.',
      items: [
        item({ title: 'Atención general', value: 'Lunes a domingo' }),
        item({ title: 'Secretaría presencial', value: 'Lun – Vie 8:00 – 18:00 · Sáb 9:00 – 13:00' }),
        item({ title: 'WhatsApp y aula virtual', value: 'Todos los días · Plataforma 24/7' }),
      ],
      ctaLabel: 'Ir a contacto',
      ctaHref: '/contact',
    }),
    section('partners', {
      eyebrow: 'Respaldo',
      title: 'Autorizaciones y convenios institucionales',
      items: [
        item({ icon: 'landmark', title: 'Ministerio de Educación', tag: 'Autoriza' }),
        item({ icon: 'graduation', title: 'Universidad aliada', tag: 'Convenio' }),
        item({ icon: 'award', title: 'Instituto aliado', tag: 'Convenio' }),
      ],
    }),
    section('cta', {
      title: '¿Listo para terminar tus estudios?',
      subtitle: 'Matrícula abierta todo el año · Certificado oficial',
      ctaLabel: 'Matricularme',
      ctaHref: '/contact',
      secondaryCtaLabel: 'Consultar por WhatsApp',
      secondaryCtaHref: '',
    }),
  ],
});

// ESCALE record of an institution from the "Código modular" row of a registry block; without a real 7-digit code, the
// ESCALE search page so the visitor can still look it up
export const escaleHrefOf = (items: SiteAboutItem[]): string => {
  const code = items.find((it) => /c[oó]digo\s+modular/i.test(it.title))?.value.replace(/\D/g, '') ?? '';
  return /^\d{7}$/.test(code) && code !== '0000000' ? `https://escale.minedu.gob.pe/PadronWeb/info/ce?cod_mod=${code}&anexo=0` : 'https://escale.minedu.gob.pe/padron-de-iiee';
};

const str = (v: unknown): string => (typeof v === 'string' ? v : '');
const isKind = (v: unknown): v is SiteAboutKind => SITE_ABOUT_KINDS.some((k) => k.key === v);

// A stored page as the API or the form hands it: kinds and tones are plain strings until checked
type RemoteItem = Partial<SiteAboutItem>;
type RemoteAboutSection = Partial<Omit<SiteAboutSection, 'kind' | 'items' | 'sideItems' | 'tone' | 'imageCaption' | 'feature'>> & {
  kind?: string;
  tone?: string;
  items?: RemoteItem[];
  sideItems?: RemoteItem[];
  imageCaption?: Partial<SiteAboutImageCaption>;
  feature?: Partial<SiteAboutFeature>;
};
export type RemoteSiteAbout = Partial<Omit<SiteAboutPage, 'sections' | 'stats' | 'subnavActions'>> & { sections?: RemoteAboutSection[]; stats?: RemoteItem[]; subnavActions?: RemoteItem[] };

const items = (list: RemoteItem[] | undefined): SiteAboutItem[] => (list ?? []).map((it) => ({ ...emptyAboutItem(), ...it }));
const strings = (list: unknown): string[] => (Array.isArray(list) ? list.filter((v): v is string => typeof v === 'string') : []);
const isTone = (v: unknown): v is SiteAboutTone => SITE_ABOUT_TONES.some((t) => t.key === v);

// Fills every field of a stored page and drops blocks of unknown kinds; undefined while never configured
export const resolveSiteAbout = (remote: RemoteSiteAbout | undefined): SiteAboutPage | undefined => {
  if (!remote) return undefined;
  const sections = (remote.sections ?? []).flatMap((s): SiteAboutSection[] =>
    isKind(s.kind)
      ? [
          {
            ...emptyAboutSection(s.kind),
            ...s,
            kind: s.kind,
            tone: isTone(s.tone) ? s.tone : '',
            items: items(s.items),
            sideItems: items(s.sideItems),
            bullets: strings(s.bullets),
            imageCaption: { ...emptyImageCaption(), ...s.imageCaption },
            feature: { ...emptyFeature(), ...s.feature, bullets: strings(s.feature?.bullets) },
          },
        ]
      : [],
  );
  const base = emptyAboutPage();
  return {
    ...base,
    enabled: Boolean(remote.enabled),
    showSubnav: Boolean(remote.showSubnav),
    navLabel: str(remote.navLabel),
    badge: str(remote.badge),
    title: str(remote.title),
    subtitle: str(remote.subtitle),
    imageUrl: str(remote.imageUrl),
    kicker: str(remote.kicker),
    ctaLabel: str(remote.ctaLabel),
    ctaHref: str(remote.ctaHref),
    secondaryCtaLabel: str(remote.secondaryCtaLabel),
    secondaryCtaHref: str(remote.secondaryCtaHref),
    peopleCaption: str(remote.peopleCaption),
    peopleImages: strings(remote.peopleImages),
    stats: items(remote.stats),
    subnavActions: items(remote.subnavActions),
    sections,
  };
};

const isNavKey = (v: unknown): v is SiteHeaderNavKey => SITE_HEADER_NAV_KEYS.includes(v as SiteHeaderNavKey);

// Known keys once each; the order always names every link (missing ones keep their default place at the end)
export type RemoteSiteHeader = Partial<Omit<SiteHeaderStyle, 'navOrder' | 'navHidden'>> & { navOrder?: string[]; navHidden?: string[] };

export const resolveSiteHeader = (remote: RemoteSiteHeader | undefined): SiteHeaderStyle | undefined => {
  if (!remote) return undefined;
  const order = [...new Set((remote.navOrder ?? []).filter(isNavKey))];
  for (const k of SITE_HEADER_NAV_KEYS) if (!order.includes(k)) order.push(k);
  return {
    navOrder: order,
    navHidden: [...new Set((remote.navHidden ?? []).filter(isNavKey))],
    buttonBg: str(remote.buttonBg),
    buttonText: str(remote.buttonText),
    secondaryBg: str(remote.secondaryBg),
    secondaryText: str(remote.secondaryText),
  };
};

export const DEFAULT_SITE_HEADER: SiteHeaderStyle = { navOrder: [...SITE_HEADER_NAV_KEYS], navHidden: [], buttonBg: '', buttonText: '', secondaryBg: '', secondaryText: '' };

// Puts the links in the header's order and drops the hidden ones; without a header the order stays as built
export const orderHeaderLinks = <T>(links: Array<{ key: SiteHeaderNavKey; link: T }>, header: SiteHeaderStyle | undefined): T[] => {
  if (!header) return links.map((l) => l.link);
  const rank = (k: SiteHeaderNavKey): number => header.navOrder.indexOf(k);
  return links
    .filter((l) => !header.navHidden.includes(l.key))
    .sort((a, b) => rank(a.key) - rank(b.key))
    .map((l) => l.link);
};

// Every uploaded media name of the page turned into the address the browser loads it from
export const resolveAboutImages = (page: SiteAboutPage, src: (file: string) => string, isMediaName: (v: string) => boolean): SiteAboutPage => {
  const of = (v: string): string => (v && isMediaName(v) ? src(v) : v);
  return {
    ...page,
    imageUrl: of(page.imageUrl),
    peopleImages: page.peopleImages.map(of),
    sections: page.sections.map((s) => ({ ...s, imageUrl: of(s.imageUrl), items: s.items.map((it) => ({ ...it, imageUrl: of(it.imageUrl) })) })),
  };
};

const HEX = /^#[0-9a-f]{6}$/i;

// Button colors of the public site: the main buttons (btn-brand and the header's Ingresar) and the secondary ones
// (btn-alt). Scoped to [data-site-public], so the panel keeps its own look. '' when nothing is set
export const siteHeaderCss = (header: SiteHeaderStyle | undefined, shade: (hex: string, amount: number) => string, readableOn: (hex: string) => string): string => {
  if (!header) return '';
  const rules: string[] = [];
  const primary = HEX.test(header.buttonBg) ? header.buttonBg : '';
  const primaryText = HEX.test(header.buttonText) ? header.buttonText : primary ? readableOn(primary) : '';
  if (primary || primaryText) {
    const sel = '[data-site-public] .btn-brand,[data-site-public] .site-btn-primary';
    rules.push(`${sel}{${primary ? `background:${primary};` : ''}${primaryText ? `color:${primaryText};` : ''}}`);
    if (primary) rules.push(`[data-site-public] .btn-brand:hover,[data-site-public] .site-btn-primary:hover{background:${shade(primary, -0.12)}}`);
  }
  const secondary = HEX.test(header.secondaryBg) ? header.secondaryBg : '';
  const secondaryText = HEX.test(header.secondaryText) ? header.secondaryText : secondary ? readableOn(secondary) : '';
  if (secondary || secondaryText) {
    const sel = '[data-site-public] .btn-alt,[data-site-public] .site-btn-secondary';
    rules.push(`${sel}{${secondary ? `background:${secondary};` : ''}${secondaryText ? `color:${secondaryText};` : ''}}`);
    if (secondary) rules.push(`[data-site-public] .btn-alt:hover,[data-site-public] .site-btn-secondary:hover{background:${shade(secondary, -0.1)}}`);
  }
  return rules.join('');
};
