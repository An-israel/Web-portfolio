import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adm } from '../src/lib/links.ts';

test('admin links keep /admin until the subdomain is switched on', () => {
  assert.equal(adm('/', ''), '/admin');
  assert.equal(adm('/projects', ''), '/admin/projects');
  assert.equal(adm('projects', ''), '/admin/projects');
});

test('admin links are clean on admin.anyisrael.com', () => {
  const on = 'https://admin.anyisrael.com';
  assert.equal(adm('/', on), '/');
  assert.equal(adm('/projects', on), '/projects');
  assert.equal(adm('/briefs/abc', on), '/briefs/abc');
});
