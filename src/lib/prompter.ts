// ------------------------------------------------------------
// Teleprompter: split a script into short lines to read on camera.
//
// A blank line always starts a new chunk, so you can decide the breaks
// yourself. Inside a paragraph, sentences are grouped until a chunk holds
// about `maxWords` words (≈ 6–10 seconds at a normal speaking pace).
// A sentence that is longer than that is split at commas, then at the
// word limit, so nothing ever overflows the screen.
// ------------------------------------------------------------

export const DEFAULT_MAX_WORDS = 22;

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean);

/** Split one long sentence into pieces of at most `max` words, preferring comma breaks. */
function splitLong(sentence: string, max: number): string[] {
  if (words(sentence).length <= max) return [sentence.trim()];
  const parts = sentence.split(/(?<=[,;:—–])\s+/);
  const out: string[] = [];
  let cur: string[] = [];
  const flush = () => {
    if (cur.length) out.push(cur.join(' '));
    cur = [];
  };
  for (const part of parts) {
    const w = words(part);
    if (w.length > max) {
      flush();
      for (let i = 0; i < w.length; i += max) out.push(w.slice(i, i + max).join(' '));
      continue;
    }
    if (cur.length + w.length > max) flush();
    cur.push(...w);
  }
  flush();
  return out;
}

/** Script text → the lines shown one at a time. */
export function chunkScript(text: string, maxWords: number = DEFAULT_MAX_WORDS): string[] {
  const max = Math.max(4, Math.round(maxWords));
  const chunks: string[] = [];
  for (const para of text.replace(/\r\n?/g, '\n').split(/\n\s*\n/)) {
    const flat = para.replace(/\s*\n\s*/g, ' ').trim();
    if (!flat) continue;
    const sentences = flat.match(/[^.!?]+[.!?]+["”’)\]]*|[^.!?]+$/g) ?? [flat];
    let cur: string[] = [];
    for (const s of sentences.flatMap((x) => splitLong(x, max))) {
      const w = words(s);
      if (cur.length && cur.length + w.length > max) {
        chunks.push(cur.join(' '));
        cur = [];
      }
      cur.push(...w);
    }
    if (cur.length) chunks.push(cur.join(' '));
  }
  return chunks;
}

/** Rough reading time for a line, in seconds (≈ 2.6 words a second). */
export const secondsFor = (line: string) => Math.max(1, Math.round(words(line).length / 2.6));
