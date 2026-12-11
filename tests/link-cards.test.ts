import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY_CATALOG, isLive, resolveCard, type LinkCatalog, type LinkRow } from '../src/lib/link-cards.ts';

const row = (r: Partial<LinkRow>): LinkRow => ({
  id: '00000000-0000-4000-8000-000000000001',
  kind: 'link',
  title: null,
  description: null,
  image_url: null,
  price: null,
  button_label: null,
  ref: null,
  ...r,
});

const catalog: LinkCatalog = {
  ...EMPTY_CATALOG,
  books: [{ slug: 'are-you-the-problem', title: 'Are You the Problem?', subtitle: 'Master your mind', tagline: null, cover_url: '/books/c.webp', price_text: '₦5,000', buy_url: 'https://selar.com/x' }],
  courses: [{ slug: 'web', title: 'Web Development', summary: 'Ship apps', price_naira: 75000 }],
};

test('own cards keep their content and never expose the URL to visitors', () => {
  const r = resolveCard(row({ kind: 'product', title: 'Kit', url: 'https://shop.co/kit', price: '₦7,500' }), catalog)!;
  assert.equal(r.card.title, 'Kit');
  assert.equal(r.card.price, '₦7,500');
  assert.equal(r.card.button_label, 'Buy now');
  assert.equal(r.dest, 'https://shop.co/kit');
  assert.ok(!('url' in r.card) && !('dest' in r.card));
});

test('book cards fill in from the book and go to its store link', () => {
  const r = resolveCard(row({ kind: 'book', ref: 'are-you-the-problem' }), catalog)!;
  assert.equal(r.card.title, 'Are You the Problem?');
  assert.equal(r.card.price, '₦5,000');
  assert.equal(r.card.image_url, '/books/c.webp');
  assert.equal(r.card.display, 'product');
  assert.equal(r.dest, 'https://selar.com/x');
});

test('a description written on the card overrides the catalog one', () => {
  const r = resolveCard(row({ kind: 'course', ref: 'web', description: 'Join the next cohort' }), catalog)!;
  assert.equal(r.card.description, 'Join the next cohort');
  assert.equal(r.card.price, '₦75,000');
  assert.equal(r.card.button_label, 'Enrol now');
});

test('cards pointing at a missing item are dropped', () => {
  assert.equal(resolveCard(row({ kind: 'book', ref: 'gone' }), catalog), null);
  assert.equal(resolveCard(row({ kind: 'resource', ref: 'not-a-resource' }), catalog), null);
});

test('free resource cards use the email gate with the resource slug', () => {
  const r = resolveCard(row({ kind: 'resource', ref: 'capcut-cheat-sheet' }), catalog)!;
  assert.equal(r.card.display, 'freebie');
  assert.equal(r.card.resource, 'capcut-cheat-sheet');
});

test('schedule: only shows between start and end', () => {
  const now = Date.parse('2026-12-11T12:00:00Z');
  assert.equal(isLive({ starts_at: null, ends_at: null }, now), true);
  assert.equal(isLive({ starts_at: '2026-12-12T00:00:00Z', ends_at: null }, now), false);
  assert.equal(isLive({ starts_at: '2026-12-10T00:00:00Z', ends_at: '2026-12-11T11:00:00Z' }, now), false);
  assert.equal(isLive({ starts_at: '2026-12-10T00:00:00Z', ends_at: '2026-12-31T00:00:00Z' }, now), true);
});
