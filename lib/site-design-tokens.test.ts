import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  countHiddenActiveTokens,
  designTokensErrors,
  resolveCustomizationLevel,
  resolveDesignTokens,
  siteTokensCss,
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
