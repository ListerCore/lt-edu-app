import assert from 'node:assert/strict';
import { test } from 'node:test';
import { emptySectionStyle, isEmptySectionStyle, resolveSectionStyle, resolveSectionStyles, sectionContrastWarnings, sectionStyleProps } from './site-section-styles';

test('a block without styles renders exactly as before (no attributes)', () => {
  assert.equal(sectionStyleProps(undefined), undefined);
  assert.equal(sectionStyleProps(emptySectionStyle()), undefined);
  assert.deepEqual(resolveSectionStyles(undefined), {});
  assert.deepEqual(resolveSectionStyles({}), {});
});

test('resolveSectionStyle reads inherit, unknown values and stray colors as "follow the style"', () => {
  const s = resolveSectionStyle({ align: 'inherit', width: 'giant', titleSize: 'xl', background: 'custom', backgroundColor: '#0F172A', cardBackground: 'surface', cardBackgroundColor: '#ffffff', textColor: 'red', mobile: { columns: '3', align: 'center', media: 'hide', padding: 'x' }, desktop: { columns: '4', align: '', media: '', padding: '' } });
  assert.equal(s.align, '');
  assert.equal(s.width, '');
  assert.equal(s.titleSize, 'xl');
  assert.equal(s.backgroundColor, '#0f172a');
  assert.equal(s.cardBackgroundColor, '', 'a color without the custom fill goes away');
  assert.equal(s.textColor, '');
  assert.equal(s.mobile.columns, '', 'phones take up to two columns');
  assert.equal(s.mobile.align, 'center');
  assert.equal(s.mobile.padding, '');
  assert.equal(s.desktop.columns, '4');
  assert.equal(resolveSectionStyle({ background: 'custom' }).background, '', 'a custom fill needs its color');
});

test('resolveSectionStyles keeps only known blocks that change something', () => {
  const out = resolveSectionStyles({ benefits: { align: 'center' }, faq: { align: 'inherit' }, hero: { align: 'left' } });
  assert.deepEqual(Object.keys(out), ['benefits']);
  assert.equal(isEmptySectionStyle(out.benefits), false);
});

test('sectionStyleProps emits closed attributes and CSS variables per breakpoint', () => {
  const s = { ...emptySectionStyle(), align: 'center', imageAspect: '16:9', background: 'brand', accentColor: '#22c55e', mobile: { columns: '1', align: 'left', media: 'hide', padding: 'compact' }, tablet: { columns: '2', align: '', media: '', padding: '' } };
  const p = sectionStyleProps(s);
  assert.ok(p);
  assert.equal(p.attrs['data-ss'], '');
  assert.equal(p.attrs['data-ss-align'], 'center');
  assert.equal(p.attrs['data-ss-iaspect'], '16-9');
  assert.equal(p.attrs['data-ss-dark'], '', 'brand fills carry white text');
  assert.equal(p.attrs['data-ss-fixed'], '');
  assert.equal(p.style['--ss-auto-fg'], '#ffffff');
  assert.equal(p.style['--ss-accent'], '#22c55e');
  assert.equal(p.attrs['data-ss-m-cols'], '1');
  assert.equal(p.style['--ss-m-cols'], '1');
  assert.equal(p.attrs['data-ss-m-media'], 'hide');
  assert.equal(p.attrs['data-ss-t-cols'], '2');
  assert.equal(p.attrs['data-ss-d-cols'], undefined);
});

test('a light custom background gets dark text', () => {
  const p = sectionStyleProps({ ...emptySectionStyle(), background: 'custom', backgroundColor: '#fef3c7' });
  assert.ok(p);
  assert.equal(p.attrs['data-ss-dark'], undefined);
  assert.equal(p.style['--ss-auto-fg'], '#111318');
});

test('sectionContrastWarnings flags custom colors under 4.5:1', () => {
  assert.equal(sectionContrastWarnings(emptySectionStyle()).length, 0);
  const low = sectionContrastWarnings({ ...emptySectionStyle(), background: 'custom', backgroundColor: '#ffffff', textColor: '#cccccc' });
  assert.equal(low.length, 1);
  assert.equal(low[0].field, 'textColor');
  assert.ok(low[0].ratio < 4.5);
  assert.equal(sectionContrastWarnings({ ...emptySectionStyle(), background: 'custom', backgroundColor: '#0f172a', textColor: '#ffffff' }).length, 0);
  assert.equal(sectionContrastWarnings({ ...emptySectionStyle(), background: 'brand', textColor: '#1e3a8a' }, '#1d4ed8').length, 1, 'checked against the brand color');
  assert.equal(sectionContrastWarnings({ ...emptySectionStyle(), background: 'brand', textColor: '#ffffff' }, '#1d4ed8').length, 0);
  assert.equal(sectionContrastWarnings({ ...emptySectionStyle(), mutedColor: '#d1d5db' }).length, 1, 'checked against white on the light theme');
});

test('the generated client carries sectionStyles and section images both ways', async () => {
  const { SiteDesign, SiteSection } = await import('./api/grpc/gen/ltedu/institution/v1/institution');
  const style = resolveSectionStyle({ align: 'center', background: 'custom', backgroundColor: '#0f172a', mobile: { columns: '1', align: '', media: 'hide', padding: '' } });
  const bytes = SiteDesign.encode({ style: 'modern', order: [], variants: {}, announcementBar: undefined, sectionRadius: '', sectionStyles: { benefits: style }, customizationLevel: '' }).finish();
  const back = resolveSectionStyles(SiteDesign.decode(bytes).sectionStyles);
  assert.deepEqual(back.benefits, style);
  const sec = SiteSection.decode(SiteSection.encode({ enabled: true, title: 'B', subtitle: '', kicker: '', imageUrl: 'https://cdn.example.com/s.png', items: [{ key: 'star', title: 'T', text: '', imageUrl: 'https://cdn.example.com/a.png' }] }).finish());
  assert.equal(sec.imageUrl, 'https://cdn.example.com/s.png');
  assert.equal(sec.items[0].imageUrl, 'https://cdn.example.com/a.png');
});

test('extended mediaMode and mediaPosition options are preserved and emitted as data attributes', () => {
  for (const [mediaMode, mediaPosition] of [
    ['hover_reveal', 'cover_card'],
    ['hover_caption', 'section_bg'],
    ['image_only', 'section_split'],
  ] as const) {
    const resolved = resolveSectionStyle({ mediaMode, mediaPosition });
    assert.equal(resolved.mediaMode, mediaMode);
    assert.equal(resolved.mediaPosition, mediaPosition);
    const props = sectionStyleProps(resolved);
    assert.equal(props?.attrs['data-ss-mmode'], mediaMode);
    assert.equal(props?.attrs['data-ss-mpos'], mediaPosition);
  }
});
