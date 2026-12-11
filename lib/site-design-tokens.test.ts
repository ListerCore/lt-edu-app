import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contrastRatio, ensureContrast } from './brand';
import {
  countHiddenActiveTokens,
  designTokensErrors,
  resolveCustomizationLevel,
  resolveDesignTokens,
  siteTokensCss,
  smartContrastVars,
  tokenContrastWarnings,
} from './site-design-tokens';

test('empty or undefined tokens produce undefined and emit no CSS', () => {
  assert.equal(resolveDesignTokens(undefined), undefined);
  assert.equal(resolveDesignTokens(null), undefined);
  assert.equal(resolveDesignTokens({ colors: {}, typography: { fontFamily: 'inherit' } }), undefined);
  assert.equal(siteTokensCss(undefined), '');
  assert.equal(siteTokensCss({}), '');
});

test('resolveDesignTokens drops invalid values, lowercases hex colors, and compacts empty groups', () => {
  const resolved = resolveDesignTokens({
    colors: { background: '#FFFAF5', textPrimary: 'not-a-color', secondary: '' },
    typography: { fontFamily: 'editorial', headingScale: 'unknown', textAlign: 'inherit' },
    spacing: { sectionSpacing: 'nope' },
  });
  assert.deepEqual(resolved, {
    colors: { background: '#fffaf5' },
    typography: { fontFamily: 'editorial' },
  });
});

test('siteTokensCss scopes neutrals to light mode and adapts dark chromatics', () => {
  const css = siteTokensCss({
    colors: { background: '#fffaf5', textPrimary: '#1f1a17', secondary: '#101420', error: '#c20e4d' },
  });
  assert.match(css, /html:not\(\.dark\) \[data-site-public\]/);
  assert.match(css, /--background:#fffaf5/);
  assert.match(css, /--foreground:#1f1a17/);
  assert.match(css, /html\.dark \[data-site-public\]/);
  assert.match(css, /--destructive:#c20e4d/);
  // #101420 has luminance < 0.12 so dark mode lightens it instead of leaving #101420 verbatim
  assert.doesNotMatch(css, /html\.dark[^}]*--secondary:#101420/);
});

test('motion tokens are wrapped in prefers-reduced-motion:no-preference', () => {
  const css = siteTokensCss({
    surface: { transitionStyle: 'smooth', animationDuration: 'fast' },
  });
  assert.match(css, /@media \(prefers-reduced-motion:no-preference\)/);
  assert.match(css, /--site-ease:cubic-bezier\(0\.22, 1, 0\.36, 1\)/);
  assert.match(css, /--site-duration:150ms/);
});

test('tokenContrastWarnings flags low contrast textPrimary on white background', () => {
  const warnings = tokenContrastWarnings({ colors: { background: '#ffffff', textPrimary: '#777777' } }, 'light', true);
  assert.ok(warnings.some((w) => w.pair === 'Texto principal / Fondo' && w.ratio < 4.5));
});

test('resolveCustomizationLevel defaults empty to advanced and countHiddenActiveTokens counts hidden fields', () => {
  assert.equal(resolveCustomizationLevel(undefined), 'advanced');
  assert.equal(resolveCustomizationLevel(''), 'advanced');
  assert.equal(resolveCustomizationLevel('basic'), 'basic');

  const tokens = {
    colors: { background: '#ffffff' },
    typography: { fontFamily: 'editorial', headingWeight: 'bold' },
    spacing: { sectionSpacing: 'relaxed', paddingScale: 'compact' },
    surface: { shadow: 'soft' },
  };
  assert.equal(countHiddenActiveTokens(tokens, 'advanced'), 0);
  assert.equal(countHiddenActiveTokens(tokens, 'intermediate'), 4);
  assert.equal(countHiddenActiveTokens(tokens, 'basic'), 6);
});

test('designTokensErrors flags malformed hex colors', () => {
  assert.deepEqual(designTokensErrors({ colors: { background: '#fffaf5' } }, 'intermediate'), {});
  const errs = designTokensErrors({ colors: { background: 'red' } }, 'basic');
  assert.ok(errs['design.tokens.colors']);
});

test('smart contrast re-tunes texts, brand and surface islands against what they sit on', () => {
  // The joseph site: navy page, white text, white cards, navy brand
  const { page, surface } = smartContrastVars({ background: '#03045e', surface: '#ffffff', textPrimary: '#ffffff', textSecondary: '#ffffff' }, '#08254d');
  assert.equal(page['--foreground'], '#ffffff');
  // The navy brand would vanish on the navy page: it is lifted toward white until it reads
  assert.ok(page['--brand'] && contrastRatio(page['--brand'], '#03045e') >= 4.5);
  // White text cannot stay on the white cards
  assert.ok(contrastRatio(page['--card-foreground'], '#ffffff') >= 4.5);
  assert.ok(contrastRatio(surface['--foreground'], '#ffffff') >= 4.5);
  assert.equal(surface['--brand'], '#08254d');
  // Already readable choices stay untouched
  const plain = smartContrastVars({ textPrimary: '#222222' }, '#08254d');
  assert.equal(plain.page['--foreground'], '#222222');
  assert.equal(plain.page['--brand'], undefined);
  assert.deepEqual(plain.surface, {});
});

test('ensureContrast keeps readable colors and moves the rest the least it can', () => {
  assert.equal(ensureContrast('#111111', '#ffffff'), '#111111');
  const lifted = ensureContrast('#08254d', '#03045e');
  assert.notEqual(lifted, '#ffffff');
  assert.ok(contrastRatio(lifted, '#03045e') >= 4.5);
});

test('heroText is kept and emitted for both schemes', () => {
  const css = siteTokensCss({ colors: { heroText: '#FFFFFF' } });
  assert.match(css, /--site-hero-text:#ffffff/);
});
