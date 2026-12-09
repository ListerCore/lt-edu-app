import assert from 'node:assert/strict';
import test from 'node:test';
import { hasHighlight, parseHighlightedText, stripHighlightMarkers } from './highlight-text';

test('plain text stays one unmarked run, and empty text gives no runs', () => {
  assert.deepEqual(parseHighlightedText('Educación Básica Alternativa'), [{ text: 'Educación Básica Alternativa', marked: false }]);
  assert.deepEqual(parseHighlightedText(''), []);
  assert.equal(hasHighlight('Sin marcas'), false);
});

test('one marked word or phrase', () => {
  assert.deepEqual(parseHighlightedText('Educación *Básica Alternativa*'), [
    { text: 'Educación ', marked: false },
    { text: 'Básica Alternativa', marked: true },
  ]);
  assert.deepEqual(parseHighlightedText('*Hola*'), [{ text: 'Hola', marked: true }]);
  assert.deepEqual(parseHighlightedText('*a*'), [{ text: 'a', marked: true }]);
  assert.equal(hasHighlight('Ciclos y *grados*'), true);
});

test('several marks in one paragraph', () => {
  assert.deepEqual(parseHighlightedText('Estudia *100 % virtual* con *acompañamiento docente*.'), [
    { text: 'Estudia ', marked: false },
    { text: '100 % virtual', marked: true },
    { text: ' con ', marked: false },
    { text: 'acompañamiento docente', marked: true },
    { text: '.', marked: false },
  ]);
});

test('multiline text keeps its line breaks, and a mark never spans two lines', () => {
  assert.deepEqual(parseHighlightedText('Primera *línea*\nSegunda línea'), [
    { text: 'Primera ', marked: false },
    { text: 'línea', marked: true },
    { text: '\nSegunda línea', marked: false },
  ]);
  assert.deepEqual(parseHighlightedText('Uno *abre\ny cierra* aquí'), [{ text: 'Uno *abre\ny cierra* aquí', marked: false }]);
});

test('lone, spaced and empty asterisks are shown as typed', () => {
  for (const s of ['5 * 3 = 15', '*Nota: llegar temprano', '**', '* *', '5 * 3 * 2', 'a * b', '***', 'Fin *']) {
    assert.deepEqual(parseHighlightedText(s), [{ text: s, marked: false }], s);
    assert.equal(stripHighlightMarkers(s), s, s);
  }
  // A spaced pair beside a valid mark does not swallow it
  assert.deepEqual(parseHighlightedText('5 * 3 y *sí*'), [
    { text: '5 * 3 y ', marked: false },
    { text: 'sí', marked: true },
  ]);
});

test('double asterisks mark the same way as single ones', () => {
  assert.deepEqual(parseHighlightedText('Notas **al día**'), [
    { text: 'Notas ', marked: false },
    { text: 'al día', marked: true },
  ]);
  // Mismatched openers do not close each other
  assert.equal(hasHighlight('**hola*'), true);
  assert.equal(stripHighlightMarkers('**hola*'), '*hola');
});

test('stripHighlightMarkers removes only the marks', () => {
  assert.equal(stripHighlightMarkers('Educación que *transforma* el futuro'), 'Educación que transforma el futuro');
  assert.equal(stripHighlightMarkers('*CEBA* Privado · *Virtual*'), 'CEBA Privado · Virtual');
  assert.equal(stripHighlightMarkers('Línea 1\n*Línea 2*'), 'Línea 1\nLínea 2');
  assert.equal(stripHighlightMarkers('Precio: 5 * 3'), 'Precio: 5 * 3');
});
