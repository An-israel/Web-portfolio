import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decideRoute } from '../src/lib/routing.ts';

const main = 'swiftcreator.vercel.app';
const sub = 'portfolio.anyisrael.com';

test('portfolio subdomain serves /portfolio pages at clean paths', () => {
  assert.deepEqual(decideRoute(sub, '/'), { kind: 'rewrite', path: '/portfolio' });
  assert.deepEqual(decideRoute(sub, '/work/lami-the-migrant-ceo'), { kind: 'rewrite', path: '/portfolio/work/lami-the-migrant-ceo' });
  assert.deepEqual(decideRoute(sub, '/portfolio/work'), { kind: 'redirect', to: '/work', status: 308 });
  assert.deepEqual(decideRoute(sub, '/admin/briefs'), { kind: 'next' });
  assert.deepEqual(decideRoute(sub, '/api/inquiry'), { kind: 'next' });
  assert.deepEqual(decideRoute(sub, '/about'), { kind: 'redirect', to: 'https://anyisrael.com/about', status: 308 });
  assert.deepEqual(decideRoute(sub, '/links'), { kind: 'redirect', to: 'https://anyisrael.com/links', status: 308 });
  const id = '00000000-0000-4000-8000-000000000001';
  assert.deepEqual(decideRoute(sub, `/go/${id}`), { kind: 'redirect', to: `https://anyisrael.com/go/${id}`, status: 308 });
  assert.deepEqual(decideRoute(sub, '/golf'), { kind: 'rewrite', path: '/portfolio/golf' }, 'only the exact /go segment');
});

test('old links on the main host still reach the portfolio', () => {
  assert.deepEqual(decideRoute(main, '/work'), { kind: 'redirect', to: '/portfolio/work', status: 308 });
  assert.deepEqual(decideRoute(main, '/brief/abc123'), { kind: 'redirect', to: '/portfolio/brief/abc123', status: 308 });
  assert.deepEqual(decideRoute(main, '/hire'), { kind: 'redirect', to: '/portfolio/hire', status: 308 });
  assert.deepEqual(decideRoute(main, '/portfolio/about'), { kind: 'redirect', to: '/about', status: 308 });
  assert.deepEqual(decideRoute(main, '/workshop'), { kind: 'next' }, 'only exact path segments are legacy');
});

test('main host passes through its own pages and files', () => {
  assert.deepEqual(decideRoute(main, '/portfolio/work'), { kind: 'next' });
  assert.deepEqual(decideRoute(main, '/admin'), { kind: 'next' });
  assert.deepEqual(decideRoute(main, '/covers/x.png'), { kind: 'next' });
  assert.deepEqual(decideRoute(main, '/'), { kind: 'next' }, 'the personal home page');
  assert.deepEqual(decideRoute(main, '/coaching'), { kind: 'next' });
  assert.deepEqual(decideRoute(main, '/links'), { kind: 'next' });
  assert.deepEqual(decideRoute(main, '/go/abc'), { kind: 'next' });
});

const admin = 'admin.anyisrael.com';
const ADMIN = 'https://admin.anyisrael.com';

test('admin subdomain serves the admin at clean paths', () => {
  assert.deepEqual(decideRoute(admin, '/', ADMIN), { kind: 'rewrite', path: '/admin' });
  assert.deepEqual(decideRoute(admin, '/projects', ADMIN), { kind: 'rewrite', path: '/admin/projects' });
  assert.deepEqual(decideRoute(admin, '/login', ADMIN), { kind: 'rewrite', path: '/admin/login' });
  assert.deepEqual(decideRoute(admin, '/links', ADMIN), { kind: 'rewrite', path: '/admin/links' }, 'the admin page, not the public /links');
  assert.deepEqual(decideRoute(admin, '/api/revalidate', ADMIN), { kind: 'next' });
  assert.deepEqual(decideRoute(admin, '/fonts/inter-latin-wght-normal.woff2', ADMIN), { kind: 'next' });
  assert.deepEqual(decideRoute(admin, '/admin/projects', ADMIN), { kind: 'redirect', to: '/projects', status: 308 });
  assert.deepEqual(decideRoute(admin, '/admin', ADMIN), { kind: 'redirect', to: '/', status: 308 });
  assert.deepEqual(decideRoute(admin, '/administrator', ADMIN), { kind: 'rewrite', path: '/admin/administrator' }, 'only the exact /admin segment');
});

test('before NEXT_PUBLIC_ADMIN_URL is set, nothing changes', () => {
  assert.deepEqual(decideRoute(admin, '/admin/projects', ''), { kind: 'next' }, 'old-style links still work on the subdomain');
  assert.deepEqual(decideRoute(admin, '/projects', ''), { kind: 'rewrite', path: '/admin/projects' });
  assert.deepEqual(decideRoute(main, '/admin/projects', ''), { kind: 'next' });
  assert.deepEqual(decideRoute(sub, '/admin', ''), { kind: 'next' });
});

test('once set, /admin on the public sites forwards to the admin subdomain', () => {
  assert.deepEqual(decideRoute('anyisrael.com', '/admin', ADMIN), { kind: 'redirect', to: ADMIN, status: 308 });
  assert.deepEqual(decideRoute('anyisrael.com', '/admin/messages', ADMIN), { kind: 'redirect', to: `${ADMIN}/messages`, status: 308 });
  assert.deepEqual(decideRoute(sub, '/admin/briefs/1', ADMIN), { kind: 'redirect', to: `${ADMIN}/briefs/1`, status: 308 });
  assert.deepEqual(decideRoute('anyisrael.com', '/about', ADMIN), { kind: 'next' });
});
