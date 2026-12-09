import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createDefaultAnnouncementItem,
  formatCountdown,
  recordDismissal,
  resolveAnnouncementContent,
  resolveAnnouncementPalette,
  resolveSiteAnnouncementBar,
  selectActiveAnnouncement,
  type DismissalStorage,
} from './announcement-bar';
import { siteConfig } from './site';
import { emptySiteHero } from './site-sections';
import type { SiteConfig } from './types';

const memoryStorage = (): DismissalStorage => {
  const map = new Map<string, string>();
  return {
    getItem: (k: string): string | null => map.get(k) ?? null,
    setItem: (k: string, v: string): void => {
      map.set(k, v);
    },
  };
};

const tenantSite = (overrides?: Partial<SiteConfig>): SiteConfig => ({
  ...siteConfig,
  name: 'CEBA Joseph Lister',
  tagline: 'Secundaria a distancia',
  whatsapp: { number: '51987654321', message: 'Hola CEBA' },
  brand: {
    logoUrl: '',
    heroUrl: '',
    heroVideoUrl: '',
    social: [],
    primaryColor: '#1d4ed8',
    accentColor: '#3b82f6',
    hero: {
      ...emptySiteHero(),
      badge: 'EBA',
      title: 'Termina tu secundaria',
      subtitle: 'Virtual',
      highlights: [],
      promo: { ...emptySiteHero().promo, enabled: true, label: 'MATRÍCULA 2027', oldValue: 'S/ 150', value: 'S/ 99', note: 'Hasta el viernes' },
      primaryCta: { label: 'Inscribirme', href: '/contact', icon: 'send' },
      slides: [],
    },
    sections: {
      platform: { enabled: true, kicker: '', title: 'Plataforma', subtitle: '', items: [] },
      benefits: { enabled: true, kicker: '', title: 'Beneficios', subtitle: '', items: [] },
      modalities: { enabled: true, kicker: '', title: 'Modalidades', subtitle: '', items: [] },
      structure: { enabled: true, kicker: '', title: 'Ciclos', subtitle: '', items: [] },
      enrollment: { enabled: true, kicker: 'Matrícula', title: 'Matricúlate *en 4 pasos*', subtitle: '', items: [{ key: 'step', title: 'Paso 1', text: '' }] },
      faq: { enabled: true, kicker: '', title: 'FAQ', subtitle: '', items: [] },
      cta: { enabled: true, kicker: '', title: 'CTA', subtitle: '', items: [] },
    },
    design: { style: 'modern', sectionRadius: '', order: ['benefits', 'modalities', 'structure', 'enrollment', 'faq'], variants: { hero: 'cover', background: 'grid', platform: 'screens', benefits: 'mosaic', modalities: 'cards', structure: 'timeline', enrollment: 'timeline', faq: 'split', cta: 'gradient' }, announcementBar: { enabled: false, items: [] }, sectionStyles: {} },
    levels: [{ name: 'Avanzado', description: '', grades: ['1.°', '2.°'] }],
    attentionModes: ['distance'],
  },
  ...overrides,
});

test('AC-01: legacy empty design resolves disabled empty announcementBar', () => {
  const bar = resolveSiteAnnouncementBar(undefined);
  assert.equal(bar.enabled, false);
  assert.deepEqual(bar.items, []);
  const selected = selectActiveAnnouncement(bar, {
    site: tenantSite(),
    scopeSlug: 'demo-eba',
    latestNews: null,
    pathname: '/',
    nowMs: Date.UTC(2026, 11, 8, 15, 0),
    isMobile: false,
    signedIn: false,
    utmCampaign: '',
  });
  assert.equal(selected, null);
});

test('AC-04: selects at most 1 bar with status > scheduled > active and priority tie-breaking', () => {
  const activeHigh = { ...createDefaultAnnouncementItem(1), id: 'active-900', kind: 'cta' as const, text: 'Activa 900', status: 'active' as const, priority: 900 };
  const scheduled = {
    ...createDefaultAnnouncementItem(2),
    id: 'sched-10',
    kind: 'cta' as const,
    text: 'Programada 10',
    status: 'scheduled' as const,
    priority: 10,
    startAt: '2026-12-08T08:00',
    endAt: '2026-12-09T08:00',
    timezone: 'America/Lima',
  };
  const statusAlert = { ...createDefaultAnnouncementItem(3), id: 'status-1', kind: 'status' as const, text: 'Mantenimiento', status: 'active' as const, priority: 1 };

  const ctx = {
    site: tenantSite(),
    scopeSlug: 'demo-eba',
    latestNews: null,
    pathname: '/',
    nowMs: Date.UTC(2026, 11, 8, 15, 0), // 10:00 America/Lima
    isMobile: false,
    signedIn: false,
    utmCampaign: '',
  };

  // Status wins over scheduled & active regardless of lower priority
  const pick1 = selectActiveAnnouncement({ enabled: true, items: [activeHigh, scheduled, statusAlert] }, ctx);
  assert.equal(pick1?.item.id, 'status-1');

  // Scheduled wins over active even when active has higher priority
  const pick2 = selectActiveAnnouncement({ enabled: true, items: [activeHigh, scheduled] }, ctx);
  assert.equal(pick2?.item.id, 'sched-10');
});

test('AC-07: countdown expires cleanly using timezone and expiredText', () => {
  const cdHide = { ...createDefaultAnnouncementItem(1), id: 'cd-hide', kind: 'countdown' as const, text: 'Cierra pronto', endAt: '2026-12-08T10:00', timezone: 'America/Lima', status: 'active' as const };
  const cdFallback = { ...cdHide, id: 'cd-text', expiredText: 'Matrícula cerrada' };

  const beforeMs = Date.UTC(2026, 11, 8, 14, 59, 50); // 09:59:50 America/Lima
  const afterMs = Date.UTC(2026, 11, 8, 15, 0, 5); // 10:00:05 America/Lima

  const baseCtx = { site: tenantSite(), scopeSlug: 'demo-eba', latestNews: null, pathname: '/', isMobile: false, signedIn: false, utmCampaign: '' };
  assert.equal(selectActiveAnnouncement({ enabled: true, items: [cdHide] }, { ...baseCtx, nowMs: beforeMs })?.expired, false);
  assert.equal(selectActiveAnnouncement({ enabled: true, items: [cdHide] }, { ...baseCtx, nowMs: afterMs }), null);

  const expiredPick = selectActiveAnnouncement({ enabled: true, items: [cdFallback] }, { ...baseCtx, nowMs: afterMs });
  assert.equal(expiredPick?.expired, true);
  assert.equal(expiredPick?.content.text, 'Matrícula cerrada');
  assert.equal(formatCountdown(90061000).formatted, '01:01:01:01');
});

test('AC-05: dismissal is scoped by campaignId and resets when campaignId changes', () => {
  const persistent = memoryStorage();
  const session = memoryStorage();
  const nowMs = Date.UTC(2026, 11, 8, 15, 0);
  const itemA = { ...createDefaultAnnouncementItem(1), id: 'camp-v1', kind: 'static' as const, text: 'Aviso v1', status: 'active' as const, dismissible: true, dismissDuration: '24h' as const };
  const itemB = { ...itemA, id: 'camp-v2', text: 'Aviso v2' };

  recordDismissal('demo-eba', 'camp-v1', '24h', nowMs, persistent, session);
  const ctx = { site: tenantSite(), scopeSlug: 'demo-eba', latestNews: null, pathname: '/', nowMs: nowMs + 1000, isMobile: false, signedIn: false, utmCampaign: '', persistentStorage: persistent, sessionStorage: session };

  assert.equal(selectActiveAnnouncement({ enabled: true, items: [itemA] }, ctx), null);
  assert.equal(selectActiveAnnouncement({ enabled: true, items: [itemB] }, ctx)?.item.id, 'camp-v2');
});

test('AC-08: WCAG AA contrast check flags low contrast (< 4.5:1) and passes high contrast', () => {
  const low = resolveAnnouncementPalette({ surface: 'solid', semanticTone: 'info', bgColor: '#fbbf24', textColor: '#ffffff', themeMode: 'adaptive' });
  assert.equal(low.meetsWcagAA, false);
  assert.ok(low.contrast < 4.5);

  const high = resolveAnnouncementPalette({ surface: 'solid', semanticTone: 'info', bgColor: '#1e293b', textColor: '#ffffff', themeMode: 'adaptive' });
  assert.equal(high.meetsWcagAA, true);
  assert.ok(high.contrast >= 4.5);
});

test('AC-09: bindings never leak H-01 (51929525631) or H-02 (ListerCore Edu) when tenant has no brand or WhatsApp', () => {
  const noBrandSite: SiteConfig = { ...siteConfig, brand: undefined };
  const waItem = { ...createDefaultAnnouncementItem(1), id: 'wa-1', kind: 'cta' as const, source: 'contact.whatsapp' as const, status: 'active' as const };
  const idItem = { ...createDefaultAnnouncementItem(2), id: 'id-1', kind: 'cta' as const, source: 'institution.identity' as const, status: 'active' as const };

  assert.equal(resolveAnnouncementContent(waItem, noBrandSite, null).ok, false);
  assert.equal(resolveAnnouncementContent(idItem, noBrandSite, null).ok, false);

  const tenantNoWa = tenantSite({ whatsapp: { number: '', message: '' } });
  assert.equal(resolveAnnouncementContent(waItem, tenantNoWa, null).ok, false);

  const tenantWithWa = tenantSite();
  const resolvedWa = resolveAnnouncementContent(waItem, tenantWithWa, null);
  assert.equal(resolvedWa.ok, true);
  assert.ok(resolvedWa.cta?.href.startsWith('https://wa.me/51987654321'));
});
