import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slugify, readingMinutes, summaryOf, outletOf } from '../src/lib/blog.ts';
import { cleanPostHtml } from '../src/lib/server/sanitize.ts';

test('slugs are clean and url-safe', () => {
  assert.equal(slugify('How I Built a Brand in 48 Hours!'), 'how-i-built-a-brand-in-48-hours');
  assert.equal(slugify('  Mindset & Money — Part 2 '), 'mindset-and-money-part-2');
  assert.equal(slugify('Café déjà vu'), 'cafe-deja-vu');
});

test('reading time and summaries', () => {
  assert.equal(readingMinutes('<p>' + 'word '.repeat(660) + '</p>'), 3);
  assert.equal(readingMinutes(''), 1);
  assert.equal(summaryOf({ excerpt: null, body_html: '<p>Hello <b>world</b></p>' }), 'Hello world');
  assert.ok(summaryOf({ excerpt: 'x '.repeat(200), body_html: '' }).length <= 158);
});

test('outlet name falls back to the host', () => {
  assert.equal(outletOf({ outlet: null, original_url: 'https://www.medium.com/@an_yisrael/post' }), 'medium.com');
  assert.equal(outletOf({ outlet: 'TechCabal', original_url: 'https://x.y' }), 'TechCabal');
});

test('post HTML is cleaned before it reaches visitors', () => {
  const dirty = '<h1>T</h1><p onclick="x()">Hi<script>alert(1)</script></p><a href="javascript:alert(1)">x</a><iframe src="https://evil"></iframe><img src="x" onerror="y">';
  const clean = cleanPostHtml(dirty);
  assert.doesNotMatch(clean, /script|onclick|onerror|javascript:|iframe/i);
  assert.match(clean, /<h2>T<\/h2>/, 'h1 inside posts becomes h2 (the page title is the only h1)');
  assert.match(cleanPostHtml('<a href="https://medium.com/x">m</a>'), /target="_blank" rel="noopener noreferrer"/);
  assert.equal(cleanPostHtml('<a href="https://anyisrael.com/about" target="_blank">a</a>'), '<a href="https://anyisrael.com/about">a</a>');
});
