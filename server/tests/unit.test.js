const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { parseMonthYear, getMonthRange, isValidObjectId } = require('../utils/dateRange');

describe('dateRange utilities', () => {
  it('parses valid explicit month and year', () => {
    assert.deepEqual(parseMonthYear('12', '2026'), { month: 12, year: 2026 });
    assert.deepEqual(parseMonthYear(1, 2025), { month: 1, year: 2025 });
  });

  it('defaults to current UTC month and year when omitted', () => {
    const now = new Date();
    assert.deepEqual(parseMonthYear(undefined, undefined), {
      month: now.getUTCMonth() + 1,
      year: now.getUTCFullYear(),
    });
  });

  it('throws 400 error on out-of-range month or year', () => {
    assert.throws(() => parseMonthYear('0', '2026'), { statusCode: 400 });
    assert.throws(() => parseMonthYear('13', '2026'), { statusCode: 400 });
    assert.throws(() => parseMonthYear('6', '1999'), { statusCode: 400 });
    assert.throws(() => parseMonthYear('6', '2101'), { statusCode: 400 });
  });

  it('builds exact half-open UTC month ranges including December rollover', () => {
    const dec = getMonthRange(12, 2026);
    assert.equal(dec.start.toISOString(), '2026-12-01T00:00:00.000Z');
    assert.equal(dec.end.toISOString(), '2027-01-01T00:00:00.000Z');
  });

  it('validates MongoDB ObjectIds accurately', () => {
    assert.equal(isValidObjectId(new mongoose.Types.ObjectId().toString()), true);
    assert.equal(isValidObjectId('not-an-object-id'), false);
    assert.equal(isValidObjectId(''), false);
  });
});
