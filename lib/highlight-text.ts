// *Asterisk* highlights of the site texts (Configuración › Sitio web): dirección wraps a word or phrase in asterisks and
// the public site paints it with the brand colors. Pure functions, no React: the <Highlighted> component renders the
// runs as spans and the metadata (tab title, meta description, alt texts) takes the plain text.
//
// Rules, close to Markdown emphasis so that ordinary text never turns colored by accident:
// - a mark opens with * (or **) right before a non-space character and closes with the same * (or **) right after one;
// - a mark stays on one line (a line break in between leaves both asterisks as typed);
// - anything that does not close that way is shown as typed: "5 * 3 = 15", "*Nota:", "**", "* *".

export interface HighlightRun {
  text: string;
  marked: boolean;
}

// (*|**) + a non-space start, then anything but * or a line break, ending on a non-space + the same opener
const MARK = /(\*{1,2})([^\s*](?:[^*\n]*[^\s*])?)\1/g;

export const parseHighlightedText = (text: string): HighlightRun[] => {
  const runs: HighlightRun[] = [];
  if (!text) return runs;
  const push = (run: string, marked: boolean): void => {
    if (!run) return;
    const last = runs[runs.length - 1];
    // Consecutive plain runs merge, so a stray asterisk does not split the text in pieces
    if (last && !last.marked && !marked) last.text += run;
    else runs.push({ text: run, marked });
  };
  let at = 0;
  for (const m of text.matchAll(MARK)) {
    const start = m.index ?? 0;
    push(text.slice(at, start), false);
    push(m[2], true);
    at = start + m[0].length;
  }
  push(text.slice(at), false);
  return runs;
};

// True when the text has at least one valid mark
export const hasHighlight = (text: string): boolean => parseHighlightedText(text).some(({ marked }) => marked);

// The text without its marks, for <title>, <meta name="description">, alt and aria-label (lone asterisks stay)
export const stripHighlightMarkers = (text: string): string =>
  parseHighlightedText(text)
    .map(({ text: run }) => run)
    .join('');
