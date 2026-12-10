import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AA,
  buildGradientMark,
  contrastRatio,
  customPalette,
  gradientContrast,
  gradientMarkClasses,
  gradientMarksCss,
  gradientMarksError,
  GRADIENT_PALETTES,
  inkFor,
  parseGradientContent,
  resolveGradientDefaults,
  resolveGradientMarks,
  SURFACE_DARK,
  type SiteGradientMarks,
} from './gradient-text';
import { hasHighlight, parseHighlightedText, stripHighlightMarkers } from './highlight-text';

const marks = (m: Partial<SiteGradientMarks>): SiteGradientMarks => ({ palette: '', shape: '', direction: '', customFrom: '', customVia: '', customTo: '', ...m });

test('$$text$$ names no option, so it takes every site default', () => {
  assert.deepEqual(parseHighlightedText('Matrícula $$2027 abierta$$'), [
    { text: 'Matrícula ', marked: false },
    { text: '2027 abierta', marked: true, gradient: {} },
  ]);
  assert.equal(hasHighlight('$$Oro$$'), true);
  assert.equal(stripHighlightMarkers('Matrícula $$caja: 2027$$ y *ya*'), 'Matrícula 2027 y ya');
  assert.equal(gradientMarkClasses({}, false), 'gm gm-p-d gm-s-d gm-a-d');
  assert.equal(gradientMarkClasses({ shape: 'caja', palette: 'aurora' }, true), 'gm gm-p-aurora gm-s-caja gm-a-d gm-on-dark');
});

test('options before the colon pick palette, shape and direction in any order, accents and case ignored', () => {
  assert.deepEqual(parseGradientContent('caja oro desc: Nuevo'), { text: 'Nuevo', options: { palette: 'oro', shape: 'caja', direction: 'desc' } });
  assert.deepEqual(parseGradientContent('Radial, OCÉANO-Píldora: Hola: mundo'), { text: 'Hola: mundo', options: { palette: 'oceano', shape: 'pildora', direction: 'radial' } });
  assert.deepEqual(parseGradientContent('cuadrado personalizado: x').options, { palette: 'propio', shape: 'caja' });
});

test('an unknown option word leaves the whole content as text', () => {
  assert.deepEqual(parseGradientContent('Nota: llegar temprano'), { text: 'Nota: llegar temprano', options: {} });
  assert.deepEqual(parseGradientContent('caja: '), { text: 'caja: ', options: {} });
});

test('stray or spaced dollars stay as typed, and $$ and * marks live together', () => {
  for (const s of ['$$', '$$ $$', 'S/ 5 $$ 3', '$$abre\ncierra$$', 'Precio $$ 20 $$']) assert.deepEqual(parseHighlightedText(s), [{ text: s, marked: false }], s);
  assert.deepEqual(parseHighlightedText('*Hola* $$rombo: mundo$$ y $$*no*$$'), [
    { text: 'Hola', marked: true },
    { text: ' ', marked: false },
    { text: 'mundo', marked: true, gradient: { shape: 'rombo' } },
    { text: ' y ', marked: false },
    { text: '*no*', marked: true, gradient: {} },
  ]);
});

test('every fixed palette reads: letters ≥ 4.5:1 on white and on dark, shapes ≥ 4.5:1 with their ink', () => {
  for (const [name, p] of Object.entries(GRADIENT_PALETTES)) {
    for (const s of p.light) assert.ok(contrastRatio(s, '#ffffff') >= AA, `${name} light ${s}`);
    for (const s of p.dark) assert.ok(contrastRatio(s, SURFACE_DARK) >= AA, `${name} dark ${s}`);
    const ink = inkFor(p.box);
    for (const s of p.box) assert.ok(contrastRatio(s, ink) >= AA, `${name} box ${s} with ${ink}`);
  }
});

test('the own palette keeps its hue but its letters are pushed to AA on both backgrounds', () => {
  // A pale yellow and a mid gray: unreadable on white as typed
  const p = customPalette(['#ffe066', '#9ca3af']);
  for (const s of p.light) assert.ok(contrastRatio(s, '#ffffff') >= AA, s);
  for (const s of p.dark) assert.ok(contrastRatio(s, SURFACE_DARK) >= AA, s);
  assert.deepEqual(p.box, ['#ffe066', '#9ca3af']);
});

test('site defaults: unknown values are dropped, "propio" needs its colors, and errors are reported', () => {
  assert.equal(resolveGradientMarks(undefined), undefined);
  assert.deepEqual(resolveGradientMarks({ palette: 'x', shape: 'caja', customFrom: '#ABCDEF', customTo: 'rojo' }), marks({ shape: 'caja', customFrom: '#abcdef' }));
  assert.deepEqual(resolveGradientDefaults(undefined), { palette: 'oro', shape: 'texto', direction: 'horizontal' });
  assert.equal(resolveGradientDefaults(marks({ palette: 'propio' })).palette, 'oro');
  assert.equal(resolveGradientDefaults(marks({ palette: 'propio', customFrom: '#112233', customTo: '#445566' })).palette, 'propio');
  assert.ok(gradientMarksError(marks({ palette: 'propio', customFrom: '#112233' })));
  assert.ok(gradientMarksError(marks({ customVia: 'azul' })));
  assert.equal(gradientMarksError(marks({ palette: 'aurora' })), undefined);
  assert.deepEqual(gradientContrast({ palette: 'oro', shape: 'marco', direction: 'asc' }), null);
  assert.ok((gradientContrast({ palette: 'oro', shape: 'caja', direction: 'asc' }) ?? [])[0].ratio >= AA);
});

test('the stylesheet maps the default classes to the site settings and only holds safe values', () => {
  const css = gradientMarksCss(marks({ palette: 'propio', shape: 'caja', direction: 'desc', customFrom: '#112233', customTo: '#445566' }), '[data-x]');
  assert.match(css, /\[data-x\] \.gm-p-propio,\[data-x\] \.gm-p-d\{--gm-l:/);
  assert.match(css, /\[data-x\] \.gm-s-caja,\[data-x\] \.gm-s-d\{/);
  assert.match(css, /\[data-x\] \.gm-a-desc,\[data-x\] \.gm-a-d\{--gm-light:linear-gradient\(135deg/);
  assert.doesNotMatch(css, /[<>]|url\(|expression/);
  // Without settings: gold letters, and letters switch to the bright stops on dark
  const base = gradientMarksCss(undefined);
  assert.match(base, /\.gm-p-oro,\.gm-p-d\{/);
  assert.match(base, /:where\(\.dark\) \.gm-s-d/);
});

test('buildGradientMark writes only the options picked and round-trips through the parser', () => {
  assert.equal(buildGradientMark('Hola', {}), '$$Hola$$');
  const mark = buildGradientMark('Nuevo', { palette: 'aurora', shape: 'pildora', direction: 'asc' });
  assert.equal(mark, '$$pildora aurora asc: Nuevo$$');
  assert.deepEqual(parseHighlightedText(mark), [{ text: 'Nuevo', marked: true, gradient: { palette: 'aurora', shape: 'pildora', direction: 'asc' } }]);
});
