import assert from 'node:assert/strict';
import test from 'node:test';
import { clampHeroTitleSize, extractYouTubeId, parseHeroMediaRadiusPx, parseSectionRadiusPx, resolveHeroMediaRadiusCss, resolveSectionRadiusVars, resolveSiteDesign, resolveSiteHero, validateHeroHeadlinePattern, youTubeThumbnailUrl } from './site-sections';

test('extractYouTubeId parses valid https YouTube URLs and rejects unsafe schemes/hosts', () => {
  assert.equal(extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('https://youtu.be/dQw4w9WgXcQ?si=123'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('https://www.youtube.com/shorts/abcdefghijk'), 'abcdefghijk');
  assert.equal(extractYouTubeId('https://www.youtube.com/embed/abcdefghijk'), 'abcdefghijk');
  assert.equal(extractYouTubeId('http://www.youtube.com/watch?v=dQw4w9WgXcQ'), '');
  assert.equal(extractYouTubeId('https://vimeo.com/123456'), '');
  assert.equal(extractYouTubeId('javascript:alert(1)'), '');
  assert.equal(youTubeThumbnailUrl('dQw4w9WgXcQ'), 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg');
});

test('resolveSiteHero fills clean defaults and auto-upgrades YouTube video slides', () => {
  const hero = resolveSiteHero({
    promo: { enabled: true, value: 'S/ 29.90', tone: 'warm', noteStyle: 'text' },
    slides: [{ kind: 'video', url: 'https://youtu.be/dQw4w9WgXcQ', caption: 'Video' }],
  });
  assert.equal(hero.layout.align, 'left');
  assert.equal(hero.layout.titleGradient, 'asterisks');
  assert.equal(hero.layout.titleSize, 'default');
  assert.equal(hero.layout.subtitleSize, 'md');
  assert.equal(hero.layout.fontStyle, 'modern');
  assert.equal(hero.layout.ctaSize, 'md');
  assert.equal(hero.media.controlsMode, 'dock');
  assert.equal(hero.media.logoPosition, 'top_right');
  assert.equal(hero.media.radius, 'md');
  const customRadius = resolveSiteHero({ media: { radius: 'xl' } });
  assert.equal(customRadius.media.radius, 'xl');
  assert.equal(hero.secondaryCta.kind, 'whatsapp');
  assert.equal(hero.secondaryCta.style, 'whatsapp');
  assert.equal(hero.promo.tone, 'warm');
  assert.equal(hero.promo.noteStyle, 'text');
  assert.equal(hero.slides[0].kind, 'youtube');
  assert.equal(hero.slides[0].caption, 'Video');
});

test('resolveSiteDesign applies sectionRadius cleanly (tokens & px) and defaults background to grid', () => {
  const withRadius = resolveSiteDesign({ style: 'modern', sectionRadius: 'lg', order: [], variants: {} });
  assert.equal(withRadius.sectionRadius, 'lg');
  assert.equal(withRadius.variants.background, 'grid');
  const withPx = resolveSiteDesign({ style: 'modern', sectionRadius: '24px', order: [], variants: { background: 'dots' } });
  assert.equal(withPx.sectionRadius, '24px');
  assert.equal(withPx.variants.background, 'dots');
  assert.deepEqual(resolveSectionRadiusVars('24px'), { '--site-radius': '24px', '--site-radius-sm': '16px' });
  assert.equal(parseHeroMediaRadiusPx('28px'), 28);
  assert.equal(resolveHeroMediaRadiusCss('0px'), '0px');
  const withInvalid = resolveSiteDesign({ style: 'modern', sectionRadius: '99px' as 'lg', order: [], variants: { background: 'invalid' } });
  assert.equal(withInvalid.sectionRadius, '');
  assert.equal(withInvalid.variants.background, 'grid');
  assert.equal(parseSectionRadiusPx('', 'institutional'), 4);
});

test('validateHeroHeadlinePattern rejects repeated letters and unbroken runs while clampHeroTitleSize scales cleanly', () => {
  assert.ok(validateHeroHeadlinePattern('aaaaaaaaaaaaaaaaaaaa'));
  assert.ok(validateHeroHeadlinePattern('Educación rrrrr aquí'));
  assert.ok(validateHeroHeadlinePattern('palabramuylargasinningunespacioenmedio'));
  assert.equal(validateHeroHeadlinePattern('Educación que *transforma* e internacionalización'), null);
  assert.equal(clampHeroTitleSize('Título normal', 'display'), 'display');
  assert.equal(clampHeroTitleSize('Supercalifragilisticoespialidoso', 'large'), 'compact');
});
