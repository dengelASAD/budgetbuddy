const mongoose = require('mongoose');

/**
 * Parse month (1-12) and year (2000-2100) from query/body, defaulting to current UTC month/year.
 */
const parseMonthYear = (rawMonth, rawYear) => {
  const now = new Date();
  const month = rawMonth !== undefined && rawMonth !== '' ? Number(rawMonth) : now.getUTCMonth() + 1;
  const year = rawYear !== undefined && rawYear !== '' ? Number(rawYear) : now.getUTCFullYear();

  if (!Number.isInteger(month) || month < 1 || month > 12) {
    const err = new Error('Month must be an integer between 1 and 12');
    err.statusCode = 400;
    throw err;
  }

  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    const err = new Error('Year must be an integer between 2000 and 2100');
    err.statusCode = 400;
    throw err;
  }

  return { month, year };
};

/**
 * Return half-open UTC date range [start, end) covering the given month (1-12) and year.
 */
const getMonthRange = (month, year) => ({
  start: new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0)),
  end: new Date(Date.UTC(year, month, 1, 0, 0, 0, 0)),
});

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

module.exports = { parseMonthYear, getMonthRange, isValidObjectId };
