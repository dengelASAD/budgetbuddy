import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getBudgetStatus, getAlertBudgets } from '../src/utils/budgetAlerts.js';
import { formatCurrency, formatDate, toDateInputValue } from '../src/utils/constants.js';

describe('budgetAlerts utilities', () => {
  it('classifies <75% as safe, 75-99% as warning, and >=100% as exceeded', () => {
    assert.equal(getBudgetStatus(0, 100).level, 'safe');
    assert.equal(getBudgetStatus(74.9, 100).level, 'safe');
    assert.equal(getBudgetStatus(75, 100).level, 'warning');
    assert.equal(getBudgetStatus(99.9, 100).level, 'warning');
    assert.equal(getBudgetStatus(100, 100).level, 'exceeded');

    const over = getBudgetStatus(150, 100);
    assert.equal(over.level, 'exceeded');
    assert.equal(over.percent, 150);
    assert.equal(over.clampedPercent, 100);
  });

  it('guards against divide-by-zero when limit is 0', () => {
    const res = getBudgetStatus(50, 0);
    assert.equal(res.level, 'safe');
    assert.equal(res.percent, 0);
  });

  it('filters safe budgets and sorts alerts descending by percentage', () => {
    const alerts = getAlertBudgets([
      { _id: '1', spent: 50, monthlyLimit: 100 },
      { _id: '2', spent: 80, monthlyLimit: 100 },
      { _id: '3', spent: 130, monthlyLimit: 100 },
    ]);
    assert.equal(alerts.length, 2);
    assert.deepEqual(
      alerts.map((a) => a._id),
      ['3', '2']
    );
  });
});

describe('formatters in constants.js', () => {
  it('formats USD currency safely including falsy values', () => {
    assert.equal(formatCurrency(0), '$0.00');
    assert.equal(formatCurrency(null), '$0.00');
    assert.equal(formatCurrency(1234.5), '$1,234.50');
  });

  it('formats dates in UTC and guards invalid inputs', () => {
    assert.equal(formatDate(null), '');
    assert.equal(formatDate('not-a-date'), '');
    assert.equal(formatDate('2026-12-20T00:00:00.000Z'), 'Dec 20, 2026');
    assert.equal(toDateInputValue('not-a-date'), '');
    assert.equal(toDateInputValue('2026-12-20T15:00:00.000Z'), '2026-12-20');
  });
});
