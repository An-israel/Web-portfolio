import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeDownloadToken, verifyDownloadToken, downloadPath } from '../src/lib/server/download-token.ts';
import { FREE_RESOURCES, downloadName, findFreeResource } from '../src/lib/free-resources.ts';

const KEY = 'test-secret';
const now = Date.UTC(2026, 11, 10, 12, 0, 0);

test('a fresh link works for its own resource only', () => {
  const t = makeDownloadToken('figma-free-tier-starter-guide', now, KEY);
  assert.equal(verifyDownloadToken('figma-free-tier-starter-guide', t, now + 60_000, KEY), true);
  assert.equal(verifyDownloadToken('tailwind-css-cheat-sheet', t, now, KEY), false, 'not reusable for another file');
});

test('links expire after an hour and cannot be forged', () => {
  const t = makeDownloadToken('daily-execution-planner', now, KEY);
  assert.equal(verifyDownloadToken('daily-execution-planner', t, now + 61 * 60_000, KEY), false);
  assert.equal(verifyDownloadToken('daily-execution-planner', t, now, 'other-key'), false);
  const [exp] = t.split('.');
  assert.equal(verifyDownloadToken('daily-execution-planner', `${Number(exp) + 99999}.${t.split('.')[1]}`, now, KEY), false, 'extending expiry breaks the signature');
  assert.equal(verifyDownloadToken('daily-execution-planner', null, now, KEY), false);
  assert.equal(verifyDownloadToken('daily-execution-planner', 'garbage', now, KEY), false);
});

test('download path is url-safe', () => {
  assert.match(downloadPath('a-b', '123.x_y-z'), /^\/api\/resources\/download\/a-b\?t=123\.x_y-z$/);
});

test('the catalog has 100 unique resources with tidy file names', () => {
  assert.equal(FREE_RESOURCES.length, 100);
  assert.equal(new Set(FREE_RESOURCES.map((r) => r.slug)).size, 100);
  assert.deepEqual(FREE_RESOURCES.map((r) => r.n), Array.from({ length: 100 }, (_, i) => i + 1));
  const figma = findFreeResource('figma-free-tier-starter-guide');
  assert.ok(figma);
  assert.equal(downloadName(figma), 'Figma-Free-Tier-Starter-Guide.pdf');
  assert.equal(findFreeResource('../etc/passwd'), undefined);
});
