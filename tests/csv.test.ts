import { test } from 'node:test';
import assert from 'node:assert/strict';
import { csvCell, toCsv } from '../src/lib/csv.ts';

test('quotes cells and doubles inner quotes', () => {
  assert.equal(csvCell('Ada "Lovelace", Esq.'), '"Ada ""Lovelace"", Esq."');
  assert.equal(csvCell(null), '""');
  assert.equal(csvCell(42), '"42"');
});

test('neutralises spreadsheet formulas', () => {
  assert.equal(csvCell('=HYPERLINK("x")'), `"'=HYPERLINK(""x"")"`);
  assert.equal(csvCell('+234 801'), `"'+234 801"`);
  assert.equal(csvCell('@me'), `"'@me"`);
  assert.equal(csvCell('a=b'), '"a=b"', 'only a leading sign is risky');
});

test('builds a UTF-8 CSV with a header row', () => {
  const out = toCsv(['email', 'source'], [['a@b.co', 'Planner — ₦0']]);
  assert.ok(out.startsWith('﻿"email","source"\r\n'));
  assert.ok(out.endsWith('"a@b.co","Planner — ₦0"'));
});
