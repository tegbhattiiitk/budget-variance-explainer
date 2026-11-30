import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { computeVariance, computeAll } from '../lib/variance.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

function loadRows() {
  return JSON.parse(readFileSync(path.join(root, 'sample-data', 'budget.json'), 'utf8'));
}
function find(rows, costCenter, month) {
  return rows.find((r) => r.costCenter === costCenter && r.month === month);
}

test('acceptance check: an expense of 120 against a budget of 100 shows a variance of 20, adverse', () => {
  const result = computeVariance({ costCenter: 'Marketing', month: '2026-01', budget: 100, actual: 120, ownerNote: '' });
  assert.equal(result.variance, 20);
  assert.equal(result.direction, 'adverse');
});

test('acceptance check: a zero budget yields an absolute variance and an undefined (null) percentage', () => {
  const result = computeVariance({ costCenter: 'Facilities', month: '2026-01', budget: 0, actual: 500, ownerNote: '' });
  assert.equal(result.variance, 500);
  assert.equal(result.percentVariance, null);
  assert.equal(result.direction, 'adverse');
});

test('underspending shows a negative variance and a favorable direction', () => {
  const results = computeAll(loadRows());
  const feb = find(results, 'Marketing', '2026-02');
  assert.equal(feb.variance, -10);
  assert.equal(feb.direction, 'favorable');
});

test('actual equal to budget is on_budget, with no open question raised', () => {
  const results = computeAll(loadRows());
  const eng = find(results, 'Engineering', '2026-01');
  assert.equal(eng.variance, 0);
  assert.equal(eng.direction, 'on_budget');
  assert.equal(eng.openQuestion, null);
});

test('a variance with a supplied owner note shows the explanation and no open question', () => {
  const results = computeAll(loadRows());
  const jan = find(results, 'Marketing', '2026-01');
  assert.match(jan.explanation, /paid campaign/);
  assert.equal(jan.openQuestion, null);
});

test('a variance with no owner note raises an open question instead of guessing a cause', () => {
  const results = computeAll(loadRows());
  const sales = find(results, 'Sales', '2026-01');
  assert.equal(sales.explanation, null);
  assert.match(sales.openQuestion, /not yet established/);
});

test('the observed variance number is identical whether or not an explanation was supplied', () => {
  const withNote = computeVariance({ costCenter: 'A', month: '2026-01', budget: 100, actual: 120, ownerNote: 'Known reason.' });
  const withoutNote = computeVariance({ costCenter: 'B', month: '2026-01', budget: 100, actual: 120, ownerNote: '' });
  assert.equal(withNote.variance, withoutNote.variance);
  assert.equal(withNote.direction, withoutNote.direction);
});
