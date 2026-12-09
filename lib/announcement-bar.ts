import { contrastRatio, isHexColor, readableTextOn } from './brand';
import type {
  AttentionMode,
  PublicNewsHeadline,
  SiteAnnouncementAlignment,
  SiteAnnouncementAudience,
  SiteAnnouncementBar,
  SiteAnnouncementCta,
  SiteAnnouncementCtaStyle,
  SiteAnnouncementDevice,
  SiteAnnouncementDismissDuration,
  SiteAnnouncementIcon,
  SiteAnnouncementItem,
  SiteAnnouncementKind,
  SiteAnnouncementPosition,
  SiteAnnouncementScroll,
  SiteAnnouncementSlide,
  SiteAnnouncementSource,
  SiteAnnouncementStatus,
  SiteAnnouncementSurface,
  SiteAnnouncementTheme,
  SiteAnnouncementTone,
  SiteConfig,
} from './types';

// Pure engine for Module 1 (Announcement Bar): closed catalogs, retrocompatible normalizer, WCAG contrast,
// tenant data bindings (strictly isolated from H-01/H-02 platform fallbacks), timezone scheduling, and selection.

export const ANNOUNCEMENT_LIMITS = { items: 8, minSlides: 2, maxSlides: 4, maxPaths: 10, maxText: 160, maxMobileText: 100, maxBadge: 24, maxCtaLabel: 36, maxCoupon: 32, maxExpiredText: 120 } as const;
export const DEFAULT_ANNOUNCEMENT_TIMEZONE = 'America/Lima';
export const ANNOUNCEMENT_HREF_PATTERN = /^(https:\/\/[^\s<>"\\]+|\/|\/[^/\s<>"\\][^\s<>"\\]*|#[A-Za-z0-9_-]+)$/;
export const ANNOUNCEMENT_ID_PATTERN = /^[a-z0-9][a-z0-9_-]{0,47}$/;

export const ANNOUNCEMENT_KINDS: Array<{ key: SiteAnnouncementKind; label: string; hint: string }> = [
  { key: 'static', label: 'Informativa estática', hint: 'Mensaje claro con badge o ícono opcional.' },
  { key: 'cta', label: 'Promocional con CTA', hint: 'Mensaje con un único botón o enlace.' },
  { key: 'countdown', label: 'Cuenta regresiva', hint: 'Temporizador DD:HH:MM:SS hasta la fecha límite.' },
  { key: 'coupon', label: 'Cupón copiable', hint: 'Botón de un clic para copiar código al portapapeles.' },
  { key: 'carousel', label: 'Carrusel rotativo', hint: 'Entre 2 y 4 mensajes con rotación y flechas.' },
  { key: 'marquee', label: 'Marquee / Ticker', hint: 'Desplazamiento continuo con pausa al enfocar.' },
  { key: 'progress', label: 'Barra de progreso', hint: 'Indicador numérico actual / meta con barra.' },
  { key: 'status', label: 'Estado / Alerta', hint: 'Máxima prioridad sobre avisos comerciales.' },
  { key: 'floating_bottom', label: 'Flotante inferior', hint: 'Anclada abajo sin empujar el encabezado.' },
];

export const ANNOUNCEMENT_SOURCES: Array<{ key: SiteAnnouncementSource; label: string; hint: string }> = [
  { key: 'manual', label: 'Manual', hint: 'Texto y enlace escritos directamente aquí.' },
  { key: 'institution.identity', label: 'Identidad institucional', hint: 'Usa el nombre y tipo real de la institución.' },
  { key: 'academic.levels', label: 'Niveles / Ciclos activos', hint: 'Lista niveles, ciclos o programas del perfil.' },
  { key: 'academic.attention_modes', label: 'Formas de atención', hint: 'Presencial, semipresencial o a distancia.' },
  { key: 'section.enrollment', label: 'Sección de Matrícula', hint: 'Título y ancla de matrícula / admisión.' },
  { key: 'section.hero_promo', label: 'Promoción de portada', hint: 'Etiqueta y valor de la promo configurada.' },
  { key: 'contact.whatsapp', label: 'WhatsApp institucional', hint: 'Número y mensaje propio de la institución.' },
  { key: 'news.latest', label: 'Último comunicado', hint: 'Titular del comunicado público más reciente.' },
];

export const ANNOUNCEMENT_ICONS: Array<{ key: SiteAnnouncementIcon; label: string }> = [
  { key: 'megaphone', label: 'Megáfono' },
  { key: 'sparkles', label: 'Destellos' },
  { key: 'bell', label: 'Campana' },
  { key: 'clock', label: 'Reloj' },
  { key: 'tag', label: 'Etiqueta' },
  { key: 'info', label: 'Información' },
  { key: 'check', label: 'Verificado' },
  { key: 'alert', label: 'Alerta' },
  { key: 'flame', label: 'Urgencia' },
  { key: 'calendar', label: 'Calendario' },
  { key: 'graduation', label: 'Académico' },
  { key: 'shield', label: 'Seguridad' },
];

export const ANNOUNCEMENT_SURFACES: Array<{ key: SiteAnnouncementSurface; label: string }> = [
  { key: 'brand', label: 'Color de marca' },
  { key: 'solid', label: 'Color sólido' },
  { key: 'gradient', label: 'Degradado de marca' },
  { key: 'semantic', label: 'Semántico (alerta)' },
];

export const ANNOUNCEMENT_TONES: Array<{ key: SiteAnnouncementTone; label: string }> = [
  { key: 'info', label: 'Informativo' },
  { key: 'success', label: 'Éxito' },
  { key: 'warning', label: 'Advertencia' },
  { key: 'danger', label: 'Crítico' },
];

export const ANNOUNCEMENT_POSITIONS: Array<{ key: SiteAnnouncementPosition; label: string }> = [
  { key: 'above_header', label: 'Encima del encabezado' },
  { key: 'below_header', label: 'Debajo del encabezado' },
  { key: 'bottom', label: 'Inferior (flotante)' },
];

export const ANNOUNCEMENT_SCROLLS: Array<{ key: SiteAnnouncementScroll; label: string }> = [
  { key: 'static', label: 'Estática (fluye con la página)' },
  { key: 'sticky', label: 'Fija al desplazarse (sticky)' },
];

export const ANNOUNCEMENT_DISMISS_DURATIONS: Array<{ key: SiteAnnouncementDismissDuration; label: string }> = [
  { key: 'session', label: 'Durante esta sesión' },
  { key: '24h', label: 'Por 24 horas' },
  { key: '7d', label: 'Por 7 días' },
  { key: 'permanent', label: 'Permanente (hasta nuevo ID)' },
];

export const ANNOUNCEMENT_STATUSES: Array<{ key: SiteAnnouncementStatus; label: string }> = [
  { key: 'active', label: 'Activa' },
  { key: 'scheduled', label: 'Programada' },
  { key: 'inactive', label: 'Inactiva' },
];

export const ANNOUNCEMENT_DEVICES: Array<{ key: SiteAnnouncementDevice; label: string }> = [
  { key: 'all', label: 'Todos los dispositivos' },
  { key: 'desktop', label: 'Solo escritorio' },
  { key: 'mobile', label: 'Solo móvil' },
];

export const ANNOUNCEMENT_AUDIENCES: Array<{ key: SiteAnnouncementAudience; label: string }> = [
  { key: 'all', label: 'Todo visitante' },
  { key: 'anonymous', label: 'Solo visitantes sin sesión' },
  { key: 'authenticated', label: 'Solo usuarios con sesión' },
];

export const ANNOUNCEMENT_CTA_STYLES: Array<{ key: SiteAnnouncementCtaStyle; label: string }> = [
  { key: 'pill', label: 'Botón píldora' },
  { key: 'outline', label: 'Contorno' },
  { key: 'link', label: 'Enlace →' },
];

const pickOne = <T extends string>(val: string | undefined, allowed: ReadonlyArray<{ key: T }>, fallback: T): T =>
  allowed.some(({ key }) => key === val) ? (val as T) : fallback;

export const createDefaultAnnouncementItem = (index = 1): SiteAnnouncementItem => ({
  id: `aviso-${index}`,
  kind: 'cta',
  source: 'manual',
  badge: 'NUEVO',
  icon: 'megaphone',
  text: '',
  mobileText: '',
  cta: { label: 'Más información', href: '/contact', openInNewTab: false, style: 'pill' },
  couponCode: '',
  expiredText: '',
  progress: { current: 0, target: 100, unit: 'vacantes' },
  slides: [
    { source: 'manual', text: '', mobileText: '', ctaLabel: '', ctaHref: '' },
    { source: 'manual', text: '', mobileText: '', ctaLabel: '', ctaHref: '' },
  ],
  surface: 'brand',
  semanticTone: 'info',
  bgColor: '',
  textColor: '',
  alignment: 'center',
  themeMode: 'adaptive',
  position: 'above_header',
  scrollBehavior: 'static',
  dismissible: true,
  dismissDuration: '24h',
  rotationSeconds: 5,
  status: 'inactive',
  priority: 100,
  startAt: '',
  endAt: '',
  timezone: DEFAULT_ANNOUNCEMENT_TIMEZONE,
  includePaths: [],
  excludePaths: [],
  device: 'all',
  audience: 'all',
  utmCampaign: '',
  allowOnProtected: false,
});

// Normalizes remote/stored Announcement Bar JSON or Protobuf into strict client state (retrocompatible with empty design)
export const resolveSiteAnnouncementBar = (remote: Partial<SiteAnnouncementBar> | undefined): SiteAnnouncementBar => {
  if (!remote || !Array.isArray(remote.items)) return { enabled: Boolean(remote?.enabled), items: [] };
  const items: SiteAnnouncementItem[] = remote.items.slice(0, ANNOUNCEMENT_LIMITS.items).map((raw, i) => {
    const kind = pickOne(raw?.kind, ANNOUNCEMENT_KINDS, 'static');
    const position = kind === 'floating_bottom' ? 'bottom' : pickOne(raw?.position, ANNOUNCEMENT_POSITIONS, 'above_header');
    const surface = pickOne(raw?.surface, ANNOUNCEMENT_SURFACES, kind === 'status' ? 'semantic' : 'brand');
    const slides: SiteAnnouncementSlide[] = Array.isArray(raw?.slides)
      ? raw.slides.slice(0, ANNOUNCEMENT_LIMITS.maxSlides).map((sl) => ({
          source: pickOne(sl?.source, ANNOUNCEMENT_SOURCES, 'manual'),
          text: sl?.text ?? '',
          mobileText: sl?.mobileText ?? '',
          ctaLabel: sl?.ctaLabel ?? '',
          ctaHref: sl?.ctaHref ?? '',
        }))
      : [];
    return {
      id: raw?.id?.trim() || `aviso-${i + 1}`,
      kind,
      source: pickOne(raw?.source, ANNOUNCEMENT_SOURCES, 'manual'),
      badge: raw?.badge ?? '',
      icon: ANNOUNCEMENT_ICONS.some(({ key }) => key === raw?.icon) ? (raw?.icon as SiteAnnouncementIcon) : '',
      text: raw?.text ?? '',
      mobileText: raw?.mobileText ?? '',
      cta: {
        label: raw?.cta?.label ?? '',
        href: raw?.cta?.href ?? '',
        openInNewTab: Boolean(raw?.cta?.openInNewTab),
        style: pickOne(raw?.cta?.style, ANNOUNCEMENT_CTA_STYLES, 'pill'),
      },
      couponCode: raw?.couponCode ?? '',
      expiredText: raw?.expiredText ?? '',
      progress: {
        current: Number.isFinite(raw?.progress?.current) ? Number(raw.progress.current) : 0,
        target: Number.isFinite(raw?.progress?.target) ? Number(raw.progress.target) : 0,
        unit: raw?.progress?.unit ?? '',
      },
      slides,
      surface,
      semanticTone: pickOne(raw?.semanticTone, ANNOUNCEMENT_TONES, 'info'),
      bgColor: raw?.bgColor ?? '',
      textColor: raw?.textColor ?? '',
      alignment: (raw?.alignment === 'split' ? 'split' : 'center') as SiteAnnouncementAlignment,
      themeMode: (raw?.themeMode === 'high_contrast' ? 'high_contrast' : 'adaptive') as SiteAnnouncementTheme,
      position,
      scrollBehavior: pickOne(raw?.scrollBehavior, ANNOUNCEMENT_SCROLLS, 'static'),
      dismissible: Boolean(raw?.dismissible),
      dismissDuration: pickOne(raw?.dismissDuration, ANNOUNCEMENT_DISMISS_DURATIONS, '24h'),
      rotationSeconds: Number.isFinite(raw?.rotationSeconds) && Number(raw.rotationSeconds) >= 4 && Number(raw.rotationSeconds) <= 15 ? Number(raw.rotationSeconds) : 5,
      status: pickOne(raw?.status, ANNOUNCEMENT_STATUSES, 'inactive'),
      priority: Number.isFinite(raw?.priority) ? Math.min(1000, Math.max(0, Number(raw.priority))) : 100,
      startAt: raw?.startAt ?? '',
      endAt: raw?.endAt ?? '',
      timezone: raw?.timezone?.trim() || DEFAULT_ANNOUNCEMENT_TIMEZONE,
      includePaths: Array.isArray(raw?.includePaths) ? raw.includePaths.slice(0, ANNOUNCEMENT_LIMITS.maxPaths) : [],
      excludePaths: Array.isArray(raw?.excludePaths) ? raw.excludePaths.slice(0, ANNOUNCEMENT_LIMITS.maxPaths) : [],
      device: pickOne(raw?.device, ANNOUNCEMENT_DEVICES, 'all'),
      audience: pickOne(raw?.audience, ANNOUNCEMENT_AUDIENCES, 'all'),
      utmCampaign: raw?.utmCampaign ?? '',
      allowOnProtected: kind === 'status' && Boolean(raw?.allowOnProtected),
    };
  });
  return { enabled: Boolean(remote.enabled), items };
};

// ---------- palette & WCAG AA contrast ----------

const SEMANTIC_LIGHT: Record<SiteAnnouncementTone, { bg: string; fg: string }> = {
  info: { bg: '#0b4f8a', fg: '#ffffff' },
  success: { bg: '#166534', fg: '#ffffff' },
  warning: { bg: '#92400e', fg: '#ffffff' },
  danger: { bg: '#9f1239', fg: '#ffffff' },
};

const SEMANTIC_DARK: Record<SiteAnnouncementTone, { bg: string; fg: string }> = {
  info: { bg: '#1d4ed8', fg: '#ffffff' },
  success: { bg: '#15803d', fg: '#ffffff' },
  warning: { bg: '#b45309', fg: '#ffffff' },
  danger: { bg: '#be123c', fg: '#ffffff' },
};

export interface AnnouncementPalette {
  bgHex: string;
  bgEndHex: string;
  fgHex: string;
  backgroundCss: string;
  contrast: number;
  meetsWcagAA: boolean;
}

// Computes effective colors and worst-case WCAG 2.1 contrast ratio (>= 4.5:1 is AA)
export const resolveAnnouncementPalette = (
  item: Pick<SiteAnnouncementItem, 'surface' | 'semanticTone' | 'bgColor' | 'textColor' | 'themeMode'>,
  brandPrimary = '',
  brandAccent = '',
  isDark = false,
): AnnouncementPalette => {
  const defaultPrimary = '#c4520a';
  const defaultAccent = '#ee7119';
  const primary = isHexColor(brandPrimary) ? brandPrimary.toLowerCase() : defaultPrimary;
  const accent = isHexColor(brandAccent) ? brandAccent.toLowerCase() : primary === defaultPrimary ? defaultAccent : primary;

  let bgHex = primary;
  let bgEndHex = primary;
  let autoFg = readableTextOn(bgHex);

  if (item.surface === 'semantic') {
    const tone = (isDark ? SEMANTIC_DARK : SEMANTIC_LIGHT)[item.semanticTone] ?? SEMANTIC_LIGHT.info;
    bgHex = tone.bg;
    bgEndHex = tone.bg;
    autoFg = tone.fg;
  } else if (item.surface === 'gradient') {
    bgHex = isHexColor(item.bgColor) ? item.bgColor.toLowerCase() : primary;
    bgEndHex = accent;
    autoFg = readableTextOn(bgHex);
  } else if (item.surface === 'solid') {
    bgHex = isHexColor(item.bgColor) ? item.bgColor.toLowerCase() : isDark ? '#1e2430' : '#1c1f27';
    bgEndHex = bgHex;
    autoFg = readableTextOn(bgHex);
  } else if (isHexColor(item.bgColor)) {
    bgHex = item.bgColor.toLowerCase();
    bgEndHex = bgHex;
    autoFg = readableTextOn(bgHex);
  }

  if (item.themeMode === 'high_contrast' && !isHexColor(item.bgColor) && item.surface !== 'semantic') {
    bgHex = isDark ? '#f8fafc' : '#111318';
    bgEndHex = bgHex;
    autoFg = isDark ? '#111318' : '#ffffff';
  }

  const fgHex = isHexColor(item.textColor) ? item.textColor.toLowerCase() : autoFg;
  const contrast = item.surface === 'gradient' ? Math.min(contrastRatio(fgHex, bgHex), contrastRatio(fgHex, bgEndHex)) : contrastRatio(fgHex, bgHex);
  const backgroundCss = item.surface === 'gradient' ? `linear-gradient(120deg, ${bgHex} 0%, ${bgEndHex} 100%)` : bgHex;

  return { bgHex, bgEndHex, fgHex, backgroundCss, contrast: Number(contrast.toFixed(2)), meetsWcagAA: contrast >= 4.5 };
};

// ---------- data binding resolver (strict H-01 & H-02 protection) ----------

const MODE_LABELS: Record<AttentionMode, string> = { in_person: 'Presencial', blended: 'Semipresencial', distance: 'A distancia' };
const stripAsterisks = (v: string): string => v.replaceAll('*', '').trim();

export interface ResolvedSlide {
  text: string;
  mobileText: string;
  cta: SiteAnnouncementCta | null;
}

export interface ResolvedAnnouncementContent {
  ok: boolean;
  badge: string;
  text: string;
  mobileText: string;
  cta: SiteAnnouncementCta | null;
  slides: ResolvedSlide[];
}

const resolveSingleSource = (
  source: SiteAnnouncementSource,
  manualText: string,
  manualMobile: string,
  manualBadge: string,
  manualCta: SiteAnnouncementCta,
  site: SiteConfig,
  latestNews: PublicNewsHeadline | null,
): { ok: boolean; badge: string; text: string; mobileText: string; cta: SiteAnnouncementCta | null } => {
  const safeHref = (href: string): string => (ANNOUNCEMENT_HREF_PATTERN.test(href.trim()) ? href.trim() : '');
  const buildCta = (label: string, href: string): SiteAnnouncementCta | null => {
    const cleanLabel = label.trim();
    const cleanHref = safeHref(href);
    if (!cleanLabel || !cleanHref) return null;
    return { label: cleanLabel, href: cleanHref, openInNewTab: manualCta.openInNewTab || cleanHref.startsWith('https://wa.me/'), style: manualCta.style };
  };

  if (source === 'manual') {
    const text = manualText.trim();
    if (!text) return { ok: false, badge: '', text: '', mobileText: '', cta: null };
    return { ok: true, badge: manualBadge.trim(), text, mobileText: manualMobile.trim() || text, cta: buildCta(manualCta.label, manualCta.href) };
  }

  // Strict H-01 / H-02 guard: tenant bindings never resolve from platform defaults when site.brand is absent
  const brand = site.brand;
  if (!brand) return { ok: false, badge: '', text: '', mobileText: '', cta: null };

  switch (source) {
    case 'institution.identity': {
      const text = manualText.trim() || `${site.name} · ${site.tagline}`;
      return { ok: true, badge: manualBadge.trim(), text, mobileText: manualMobile.trim() || site.name, cta: buildCta(manualCta.label || 'Conocer más', manualCta.href || '/contact') };
    }
    case 'academic.levels': {
      if (brand.levels.length === 0) return { ok: false, badge: '', text: '', mobileText: '', cta: null };
      const names = brand.levels.map((l) => l.name).slice(0, 4).join(' · ');
      const text = manualText.trim() || `Oferta académica: ${names}`;
      return { ok: true, badge: manualBadge.trim(), text, mobileText: manualMobile.trim() || names, cta: buildCta(manualCta.label || 'Ver estructura', manualCta.href || '/#estructura') };
    }
    case 'academic.attention_modes': {
      if (brand.attentionModes.length === 0) return { ok: false, badge: '', text: '', mobileText: '', cta: null };
      const modes = brand.attentionModes.map((m) => MODE_LABELS[m as AttentionMode] ?? m).join(' · ');
      const text = manualText.trim() || `Modalidades disponibles: ${modes}`;
      return { ok: true, badge: manualBadge.trim(), text, mobileText: manualMobile.trim() || modes, cta: buildCta(manualCta.label || 'Ver modalidades', manualCta.href || '/#modalidades') };
    }
    case 'section.enrollment': {
      const enr = brand.sections.enrollment;
      const title = stripAsterisks(enr.title);
      if (!title && !manualText.trim()) return { ok: false, badge: '', text: '', mobileText: '', cta: null };
      const text = manualText.trim() || title;
      const href = manualCta.href.trim() || (enr.enabled && enr.items.length > 0 ? '/#matricula' : '/contact');
      return { ok: true, badge: manualBadge.trim() || enr.kicker.trim(), text, mobileText: manualMobile.trim() || text, cta: buildCta(manualCta.label || 'Matrícula', href) };
    }
    case 'section.hero_promo': {
      const promo = brand.hero.promo;
      if (!promo.enabled || !promo.value.trim()) return { ok: false, badge: '', text: '', mobileText: '', cta: null };
      const autoText = [promo.label.trim(), promo.value.trim(), promo.note.trim()].filter(Boolean).join(' · ');
      const text = manualText.trim() || autoText;
      const href = manualCta.href.trim() || brand.hero.primaryCta.href.trim() || '/contact';
      return { ok: true, badge: manualBadge.trim() || promo.label.trim().slice(0, 24), text, mobileText: manualMobile.trim() || `${promo.value.trim()}`, cta: buildCta(manualCta.label || brand.hero.primaryCta.label || 'Consultar', href) };
    }
    case 'contact.whatsapp': {
      const num = site.whatsapp.number.trim();
      // H-01 guard: never expose platform default number if tenant did not configure one
      if (!num || num === '51929525631') return { ok: false, badge: '', text: '', mobileText: '', cta: null };
      const waHref = `https://wa.me/${encodeURIComponent(num)}?text=${encodeURIComponent(site.whatsapp.message || `Hola, quisiera más información sobre ${site.name}.`)}`;
      const text = manualText.trim() || `Atención directa por WhatsApp — ${site.name}`;
      const href = manualCta.href.trim() && manualCta.href.trim() !== '/contact' ? manualCta.href.trim() : waHref;
      return { ok: true, badge: manualBadge.trim(), text, mobileText: manualMobile.trim() || 'Escríbenos por WhatsApp', cta: buildCta(manualCta.label || 'WhatsApp', href) };
    }
    case 'news.latest': {
      if (!latestNews) {
        if (!manualText.trim()) return { ok: false, badge: '', text: '', mobileText: '', cta: null };
        return { ok: true, badge: manualBadge.trim() || 'AVISO', text: manualText.trim(), mobileText: manualMobile.trim() || manualText.trim(), cta: buildCta(manualCta.label || 'Ver comunicados', manualCta.href || '/news') };
      }
      const text = manualText.trim() || latestNews.title;
      return { ok: true, badge: manualBadge.trim() || 'COMUNICADO', text, mobileText: manualMobile.trim() || text, cta: buildCta(manualCta.label || 'Leer', manualCta.href || `/news/${encodeURIComponent(latestNews.slug)}`) };
    }
  }
};

export const resolveAnnouncementContent = (item: SiteAnnouncementItem, site: SiteConfig, latestNews: PublicNewsHeadline | null): ResolvedAnnouncementContent => {
  if (item.kind === 'carousel') {
    const slides: ResolvedSlide[] = [];
    for (const sl of item.slides) {
      const resolved = resolveSingleSource(sl.source, sl.text, sl.mobileText, '', { label: sl.ctaLabel || item.cta.label, href: sl.ctaHref || item.cta.href, openInNewTab: item.cta.openInNewTab, style: item.cta.style }, site, latestNews);
      if (resolved.ok) slides.push({ text: resolved.text, mobileText: resolved.mobileText, cta: resolved.cta });
    }
    if (slides.length < ANNOUNCEMENT_LIMITS.minSlides) return { ok: false, badge: '', text: '', mobileText: '', cta: null, slides: [] };
    return { ok: true, badge: item.badge.trim(), text: slides[0].text, mobileText: slides[0].mobileText, cta: slides[0].cta, slides };
  }
  const single = resolveSingleSource(item.source, item.text, item.mobileText, item.badge, item.cta, site, latestNews);
  return { ...single, slides: [] };
};

// ---------- timezone, countdown & dismissal ----------

// Formats an epoch timestamp as "YYYY-MM-DDTHH:mm:ss" in an IANA timezone (safe fallback to America/Lima)
export const formatInTimezone = (epochMs: number, timeZone: string): string => {
  const fmt = (tz: string): string =>
    new Intl.DateTimeFormat('sv-SE', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
      .format(new Date(epochMs))
      .replace(' ', 'T');
  try {
    return fmt(timeZone || DEFAULT_ANNOUNCEMENT_TIMEZONE);
  } catch {
    return fmt(DEFAULT_ANNOUNCEMENT_TIMEZONE);
  }
};

// Converts a local "YYYY-MM-DDTHH:mm" string in `timeZone` into UTC epoch milliseconds
export const parseTargetEpochMs = (localIso: string, timeZone: string): number | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(localIso.trim());
  if (!match) return null;
  const [, y, m, d, hh, mm] = match;
  const guessUtc = Date.UTC(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm), 0);
  const rendered = formatInTimezone(guessUtc, timeZone);
  const rm = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})$/.exec(rendered);
  if (!rm) return guessUtc;
  const renderedAsUtc = Date.UTC(Number(rm[1]), Number(rm[2]) - 1, Number(rm[3]), Number(rm[4]), Number(rm[5]), Number(rm[6]));
  return guessUtc + (guessUtc - renderedAsUtc);
};

export const formatCountdown = (remainingMs: number): { expired: boolean; formatted: string; days: number; hours: number; minutes: number; seconds: number } => {
  if (remainingMs <= 0) return { expired: true, formatted: '00:00:00:00', days: 0, hours: 0, minutes: 0, seconds: 0 };
  const totalSec = Math.floor(remainingMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const pad = (n: number): string => String(n).padStart(2, '0');
  return { expired: false, formatted: `${pad(days)}:${pad(hours)}:${pad(minutes)}:${pad(seconds)}`, days, hours, minutes, seconds };
};

export interface DismissalStorage {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

export const dismissalKey = (scopeSlug: string, campaignId: string): string => `lt-edu-ann-dismiss:${scopeSlug}:${campaignId}`;

const DISMISS_MS: Record<Exclude<SiteAnnouncementDismissDuration, 'session' | 'permanent'>, number> = {
  '24h': 24 * 60 * 60 * 1000,
  '7d': 7 * 24 * 60 * 60 * 1000,
};

export const isDismissed = (scopeSlug: string, campaignId: string, nowMs: number, persistentStorage?: DismissalStorage | null, sessionStorageRef?: DismissalStorage | null): boolean => {
  const key = dismissalKey(scopeSlug, campaignId);
  try {
    if (sessionStorageRef?.getItem(key) === '1') return true;
    const raw = persistentStorage?.getItem(key);
    if (!raw) return false;
    if (raw === 'permanent') return true;
    const until = Number(raw);
    return Number.isFinite(until) && nowMs < until;
  } catch {
    return false;
  }
};

export const recordDismissal = (
  scopeSlug: string,
  campaignId: string,
  duration: SiteAnnouncementDismissDuration,
  nowMs: number,
  persistentStorage?: DismissalStorage | null,
  sessionStorageRef?: DismissalStorage | null,
): void => {
  const key = dismissalKey(scopeSlug, campaignId);
  try {
    if (duration === 'session') {
      sessionStorageRef?.setItem(key, '1');
      return;
    }
    persistentStorage?.setItem(key, duration === 'permanent' ? 'permanent' : String(nowMs + DISMISS_MS[duration]));
  } catch {
    // Ignore blocked storage in private browsing modes
  }
};

// ---------- deterministic selection engine (at most 1 active bar) ----------

const matchPathPattern = (pathname: string, pattern: string): boolean => {
  const clean = pattern.trim();
  if (!clean) return false;
  if (clean.endsWith('*')) return pathname.startsWith(clean.slice(0, -1));
  return pathname === clean;
};

const isProtectedPath = (pathname: string): boolean => pathname.startsWith('/auth') || pathname.startsWith('/dashboard');

export interface AnnouncementContext {
  site: SiteConfig;
  scopeSlug: string;
  latestNews: PublicNewsHeadline | null;
  pathname: string;
  nowMs: number;
  isMobile: boolean;
  signedIn: boolean | null;
  utmCampaign: string;
  persistentStorage?: DismissalStorage | null;
  sessionStorage?: DismissalStorage | null;
}

export interface ResolvedAnnouncement {
  item: SiteAnnouncementItem;
  content: ResolvedAnnouncementContent;
  countdownTargetMs: number | null;
  expired: boolean;
}

// Evaluates eligibility and returns at most 1 announcement: status > scheduled > active, then priority descending
export const selectActiveAnnouncement = (bar: SiteAnnouncementBar | undefined, ctx: AnnouncementContext): ResolvedAnnouncement | null => {
  if (!bar?.enabled || bar.items.length === 0) return null;

  const candidates: Array<{ tier: number; priority: number; index: number; resolved: ResolvedAnnouncement }> = [];

  for (let index = 0; index < bar.items.length; index++) {
    const item = bar.items[index];
    if (item.status === 'inactive') continue;

    if (isProtectedPath(ctx.pathname) && !(item.kind === 'status' && item.allowOnProtected)) continue;
    if (item.excludePaths.some((p) => matchPathPattern(ctx.pathname, p))) continue;
    if (item.includePaths.length > 0 && !item.includePaths.some((p) => matchPathPattern(ctx.pathname, p))) continue;

    if (item.device === 'mobile' && !ctx.isMobile) continue;
    if (item.device === 'desktop' && ctx.isMobile) continue;

    if (item.audience === 'authenticated' && ctx.signedIn !== true) continue;
    if (item.audience === 'anonymous' && ctx.signedIn !== false) continue;

    if (item.utmCampaign.trim() !== '' && ctx.utmCampaign !== item.utmCampaign.trim()) continue;
    if (item.dismissible && isDismissed(ctx.scopeSlug, item.id, ctx.nowMs, ctx.persistentStorage, ctx.sessionStorage)) continue;

    const nowLocal = formatInTimezone(ctx.nowMs, item.timezone).slice(0, 16);
    if (item.status === 'scheduled') {
      if (!item.startAt || !item.endAt) continue;
      if (nowLocal < item.startAt || nowLocal >= item.endAt) continue;
    } else if (item.startAt && nowLocal < item.startAt) {
      continue;
    }

    let expired = false;
    if (item.endAt && nowLocal >= item.endAt) {
      if (item.kind === 'countdown' && item.expiredText.trim() !== '') expired = true;
      else continue;
    }

    const countdownTargetMs = item.kind === 'countdown' && item.endAt ? parseTargetEpochMs(item.endAt, item.timezone) : null;
    const content = resolveAnnouncementContent(item, ctx.site, ctx.latestNews);
    if (!content.ok) continue;

    const finalContent: ResolvedAnnouncementContent = expired
      ? { ...content, text: item.expiredText.trim(), mobileText: item.expiredText.trim() }
      : content;

    const tier = item.kind === 'status' ? 3 : item.status === 'scheduled' ? 2 : 1;
    candidates.push({
      tier,
      priority: item.priority,
      index,
      resolved: { item, content: finalContent, countdownTargetMs, expired },
    });
  }

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => b.tier - a.tier || b.priority - a.priority || a.index - b.index);
  return candidates[0].resolved;
};
