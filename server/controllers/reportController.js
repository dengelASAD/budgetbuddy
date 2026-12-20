const Transaction = require('../models/Transaction');
const { parseMonthYear, getMonthRange } = require('../utils/dateRange');

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * GET /api/reports/summary?month=&year=
 * Return expense category breakdown for the selected month and 6-month income vs. expense trend.
 */
const getReportSummary = async (req, res, next) => {
  try {
    const { month, year } = parseMonthYear(req.query.month, req.query.year);
    const { start: monthStart, end: monthEnd } = getMonthRange(month, year);

    // 6-month window ending at the selected month/year
    const trendStart = new Date(Date.UTC(year, month - 6, 1, 0, 0, 0, 0));

    const [breakdownRaw, monthTotalsRaw, trendRaw] = await Promise.all([
      Transaction.aggregate([
        {
          $match: {
            userId: req.user._id,
            type: 'expense',
            date: { $gte: monthStart, $lt: monthEnd },
          },
        },
        {
          $group: {
            _id: '$categoryId',
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        {
          $lookup: {
            from: 'categories',
            localField: '_id',
            foreignField: '_id',
            as: 'category',
          },
        },
        {
          $unwind: {
            path: '$category',
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $project: {
            _id: 0,
            categoryId: '$_id',
            name: { $ifNull: ['$category.name', 'Uncategorized'] },
            color: { $ifNull: ['$category.color', '#6366f1'] },
            total: { $round: ['$total', 2] },
            count: 1,
          },
        },
        { $sort: { total: -1 } },
      ]),
      Transaction.aggregate([
        {
          $match: {
            userId: req.user._id,
            date: { $gte: monthStart, $lt: monthEnd },
          },
        },
        {
          $group: {
            _id: '$type',
            total: { $sum: '$amount' },
          },
        },
      ]),
      Transaction.aggregate([
        {
          $match: {
            userId: req.user._id,
            date: { $gte: trendStart, $lt: monthEnd },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: { date: '$date', timezone: 'UTC' } },
              month: { $month: { date: '$date', timezone: 'UTC' } },
              type: '$type',
            },
            total: { $sum: '$amount' },
          },
        },
      ]),
    ]);

    let totalIncome = 0;
    let totalExpenses = 0;
    for (const row of monthTotalsRaw) {
      if (row._id === 'income') totalIncome = Math.round(row.total * 100) / 100;
      if (row._id === 'expense') totalExpenses = Math.round(row.total * 100) / 100;
    }

    const categoryBreakdown = breakdownRaw.map((item) => ({
      ...item,
      percentage:
        totalExpenses > 0 ? Math.round((item.total / totalExpenses) * 1000) / 10 : 0,
    }));

    const trendMap = new Map();
    for (const row of trendRaw) {
      const key = `${row._id.year}-${row._id.month}`;
      const entry = trendMap.get(key) || { income: 0, expenses: 0 };
      if (row._id.type === 'income') entry.income = Math.round(row.total * 100) / 100;
      if (row._id.type === 'expense') entry.expenses = Math.round(row.total * 100) / 100;
      trendMap.set(key, entry);
    }

    const monthlyTrend = [];
    for (let offset = 5; offset >= 0; offset -= 1) {
      const d = new Date(Date.UTC(year, month - 1 - offset, 1));
      const slotYear = d.getUTCFullYear();
      const slotMonth = d.getUTCMonth() + 1;
      const key = `${slotYear}-${slotMonth}`;
      const values = trendMap.get(key) || { income: 0, expenses: 0 };

      monthlyTrend.push({
        month: slotMonth,
        year: slotYear,
        label: `${SHORT_MONTHS[slotMonth - 1]} ${String(slotYear).slice(-2)}`,
        income: values.income,
        expenses: values.expenses,
      });
    }

    return res.status(200).json({
      month,
      year,
      totalIncome,
      totalExpenses,
      categoryBreakdown,
      monthlyTrend,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = { getReportSummary };
