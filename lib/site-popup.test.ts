import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_SITE_POPUP_STYLE, popupFrameStyles, popupLayoutOf, popupStyleSummary, resolveSitePopupStyle, sitePopupStyleError, SITE_POPUP_VARIANTS } from './site-popup';

test('a site that never configured the pop-up keeps the original look and layout', () => {
  assert.equal(resolveSitePopupStyle(undefined), undefined);
  assert.equal(resolveSitePopupStyle(null), undefined);
  assert.equal(popupFrameStyles(undefined), undefined);
  assert.equal(popupLayoutOf(undefined, { kind: 'alert', hasCover: false }), 'classic');
  assert.equal(popupLayoutOf(undefined, { kind: 'announcement', hasCover: true }), 'classic');
  assert.equal(popupStyleSummary(undefined), 'Diseño original');
});

test('resolveSitePopupStyle fills gaps, clamps numbers and drops bad colors', () => {
  const s = resolveSitePopupStyle({ variant: 'nope', borderRadius: 99, backdropBlurAmount: -4, backdropOpacity: 300, borderColor: '#ABCDEF', backdropTintColor: 'red' });
  assert.ok(s);
  assert.equal(s.variant, 'auto');
  assert.equal(s.borderRadius, 40);
  assert.equal(s.backdropBlurAmount, 0);
  assert.equal(s.backdropOpacity, 90);
  assert.equal(s.borderColor, '#abcdef');
  assert.equal(s.backdropTintColor, '');
  assert.equal(s.borderWidth, DEFAULT_SITE_POPUP_STYLE.borderWidth);
  assert.equal(s.backdropMode, DEFAULT_SITE_POPUP_STYLE.backdropMode);
});

test('auto keeps the original layout except for alerts, which get the urgent template', () => {
  const s = { ...DEFAULT_SITE_POPUP_STYLE, variant: 'auto' as const };
  assert.equal(popupLayoutOf(s, { kind: 'announcement', hasCover: true }), 'classic');
  assert.equal(popupLayoutOf(s, { kind: 'notice', hasCover: false }), 'classic');
  assert.equal(popupLayoutOf(s, { kind: 'alert', hasCover: true }), 'urgent');
});

test('picture templates fall back to the plain notice without a cover', () => {
  for (const variant of ['flyer', 'split', 'promo'] as const) {
    const s = { ...DEFAULT_SITE_POPUP_STYLE, variant };
    assert.equal(popupLayoutOf(s, { kind: 'announcement', hasCover: true }), variant);
    assert.equal(popupLayoutOf(s, { kind: 'announcement', hasCover: false }), 'info');
  }
  assert.equal(popupLayoutOf({ ...DEFAULT_SITE_POPUP_STYLE, variant: 'urgent' }, { kind: 'notice', hasCover: false }), 'urgent');
  assert.equal(SITE_POPUP_VARIANTS.length, 6);
});

test('backdrop modes: none is sharp, dim only tints, blur only blurs, blur_dim does both', () => {
  const base = { ...DEFAULT_SITE_POPUP_STYLE, backdropBlurAmount: 8, backdropOpacity: 40, backdropTintColor: '#0f172a' };
  const none = popupFrameStyles({ ...base, backdropMode: 'none' });
  assert.deepEqual([none?.overlay.background, none?.overlay.backdropFilter], ['transparent', 'none']);
  const dim = popupFrameStyles({ ...base, backdropMode: 'dim' });
  assert.deepEqual([dim?.overlay.background, dim?.overlay.backdropFilter], ['rgba(15, 23, 42, 0.4)', 'none']);
  const blur = popupFrameStyles({ ...base, backdropMode: 'blur' });
  assert.deepEqual([blur?.overlay.background, blur?.overlay.backdropFilter], ['transparent', 'blur(8px)']);
  const both = popupFrameStyles({ ...base, backdropMode: 'blur_dim' });
  assert.deepEqual([both?.overlay.background, both?.overlay.backdropFilter], ['rgba(15, 23, 42, 0.4)', 'blur(8px)']);
  // Empty tint is black
  assert.equal(popupFrameStyles({ ...base, backdropMode: 'dim', backdropTintColor: '' })?.overlay.background, 'rgba(0, 0, 0, 0.4)');
});

test('border: width, style and color; double needs 3 px to show; none removes it', () => {
  const s = DEFAULT_SITE_POPUP_STYLE;
  assert.equal(popupFrameStyles({ ...s, borderRadius: 24 })?.panel.borderRadius, '24px');
  assert.equal(popupFrameStyles({ ...s, borderWidth: 'thick', borderColor: '#112233' })?.panel.border, '4px solid #112233');
  assert.equal(popupFrameStyles({ ...s, borderWidth: 'thin', borderStyle: 'double', borderColor: '#112233' })?.panel.border, '3px double #112233');
  assert.equal(popupFrameStyles({ ...s, borderWidth: 'medium', borderStyle: 'dashed', borderColor: '#112233' })?.panel.border, '2px dashed #112233');
  assert.equal(popupFrameStyles({ ...s, borderWidth: 'none' })?.panel.border, 'none');
});

test('defaults reproduce the original Dialog: 12 px corners, thin border, 4 px blur, 10 % black', () => {
  const f = popupFrameStyles(DEFAULT_SITE_POPUP_STYLE);
  assert.equal(f?.panel.borderRadius, '12px');
  assert.equal(f?.overlay.background, 'rgba(0, 0, 0, 0.1)');
  assert.equal(f?.overlay.backdropFilter, 'blur(4px)');
});

test('client validation only flags malformed colors', () => {
  assert.equal(sitePopupStyleError(undefined), undefined);
  assert.equal(sitePopupStyleError(DEFAULT_SITE_POPUP_STYLE), undefined);
  assert.ok(sitePopupStyleError({ ...DEFAULT_SITE_POPUP_STYLE, borderColor: '#12' }));
  assert.ok(sitePopupStyleError({ ...DEFAULT_SITE_POPUP_STYLE, backdropTintColor: 'gray' }));
});

test('the generated client carries design.popup both ways, and an old design has none', async () => {
  const { SiteDesign } = await import('./api/grpc/gen/ltedu/institution/v1/institution');
  const popup = { ...DEFAULT_SITE_POPUP_STYLE, variant: 'split' as const, borderRadius: 28, borderWidth: 'medium' as const, borderStyle: 'dashed' as const, borderColor: '#112233', backdropMode: 'blur' as const, backdropBlurAmount: 12, backdropTintColor: '#0f172a', backdropOpacity: 35 };
  const bytes = SiteDesign.encode({ style: 'modern', order: [], variants: {}, announcementBar: undefined, sectionRadius: '', sectionStyles: {}, customizationLevel: '', popup }).finish();
  assert.deepEqual(resolveSitePopupStyle(SiteDesign.decode(bytes).popup), popup);
  const old = SiteDesign.decode(SiteDesign.encode({ style: 'modern', order: [], variants: {}, announcementBar: undefined, sectionRadius: '', sectionStyles: {}, customizationLevel: '' }).finish());
  assert.equal(old.popup, undefined);
});

test('resolveSiteDesign leaves popup out until configured', async () => {
  const { resolveSiteDesign } = await import('./site-sections');
  assert.equal('popup' in resolveSiteDesign({ style: 'modern', order: [], variants: {} }), false);
  assert.equal(resolveSiteDesign({ style: 'modern', order: [], variants: {}, popup: { variant: 'promo', borderRadius: 20 } }).popup?.variant, 'promo');
});
