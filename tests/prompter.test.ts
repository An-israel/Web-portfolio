import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chunkScript, secondsFor } from '../src/lib/prompter.ts';

const wc = (s: string) => s.split(/\s+/).filter(Boolean).length;

test('blank lines always start a new line on screen', () => {
  assert.deepEqual(chunkScript('Hard work alone will keep you broke.\n\nHere is why.'), [
    'Hard work alone will keep you broke.',
    'Here is why.',
  ]);
});

test('sentences are grouped up to the word limit', () => {
  const text = 'One two three four five. Six seven eight nine ten. Eleven twelve.';
  assert.deepEqual(chunkScript(text, 10), ['One two three four five. Six seven eight nine ten.', 'Eleven twelve.']);
});

test('a long sentence is split and no line goes over the limit', () => {
  const long = Array.from({ length: 50 }, (_, i) => `w${i}`).join(' ') + '.';
  const out = chunkScript(long, 12);
  assert.ok(out.length >= 5);
  for (const line of out) assert.ok(wc(line) <= 12, line);
  assert.equal(out.join(' '), long);
});

test('long sentences prefer to break at commas', () => {
  const out = chunkScript('If you want to grow on social media this year, stop posting randomly and start posting with a clear plan every single day.', 12);
  assert.equal(out[0], 'If you want to grow on social media this year,');
});

test('empty script gives no lines; single newlines are joined', () => {
  assert.deepEqual(chunkScript('   \n\n  '), []);
  assert.deepEqual(chunkScript('Line one\ncontinues here.'), ['Line one continues here.']);
});

test('reading time is at least one second', () => {
  assert.equal(secondsFor('Hi.'), 1);
  assert.equal(secondsFor(Array(26).fill('word').join(' ')), 10);
});
