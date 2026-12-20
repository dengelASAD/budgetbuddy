const Transaction = require('../models/Transaction');
const Category = require('../models/Category');
const Budget = require('../models/Budget');
const { parseMonthYear, getMonthRange, isValidObjectId } = require('../utils/dateRange');

/**
 * Validate that a category exists, belongs to the user, and matches the transaction type.
 */
const resolveValidatedCategory = async (userId, categoryId, type) => {
  if (!categoryId || !isValidObjectId(categoryId)) {
    const err = new Error('Please select a valid category');
    err.statusCode = 400;
    throw err;
  }

  const category = await Category.findOne({ _id: categoryId, userId });
  if (!category) {
    const err = new Error('Category not found');
    err.statusCode = 404;
    throw err;
  }

  if (category.type !== type) {
    const err = new Error(`Category "${category.name}" is for ${category.type}, not ${type}`);
    err.statusCode = 400;
    throw err;
  }

  return category;
};

const SORT_OPTIONS = {
  date_desc: { date: -1, createdAt: -1 },
  date_asc: { date: 1, createdAt: 1 },
  amount_desc: { amount: -1, date: -1 },
  amount_asc: { amount: 1, date: -1 },
};

const MAX_AMOUNT = 9999999999.99;

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * GET /api/transactions
 * List authenticated user's transactions with filtering (type, category, month/year or date range, search) and sorting.
 */
const getTransactions = async (req, res, next) => {
  try {
    const filter = { userId: req.user._id };
    const { type, categoryId, month, year, startDate, endDate, search, sortBy, limit } = req.query;

    if (type === 'income' || type === 'expense') {
      filter.type = type;
    }

    if (categoryId) {
      const ids = String(categoryId)
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean);
      if (ids.some((id) => !isValidObjectId(id))) {
        return res.status(400).json({ message: 'Invalid category ID filter' });
      }
      if (ids.length === 1) {
        filter.categoryId = ids[0];
      } else if (ids.length > 1) {
        filter.categoryId = { $in: ids };
      }
    }

    if (startDate || endDate) {
      const dateQuery = {};
      if (startDate) {
        const start = new Date(`${startDate}T00:00:00.000Z`);
        if (Number.isNaN(start.getTime())) {
          return res.status(400).json({ message: 'Invalid start date' });
        }
        dateQuery.$gte = start;
      }
      if (endDate) {
        const end = new Date(`${endDate}T23:59:59.999Z`);
        if (Number.isNaN(end.getTime())) {
          return res.status(400).json({ message: 'Invalid end date' });
        }
        dateQuery.$lte = end;
      }
      if (dateQuery.$gte && dateQuery.$lte && dateQuery.$gte > dateQuery.$lte) {
        return res.status(400).json({ message: 'Start date cannot be after end date' });
      }
      filter.date = dateQuery;
    } else if (month !== undefined || year !== undefined) {
      const parsed = parseMonthYear(month, year);
      const { start, end } = getMonthRange(parsed.month, parsed.year);
      filter.date = { $gte: start, $lt: end };
    }

    const trimmedSearch = search?.trim();
    if (trimmedSearch) {
      const regex = new RegExp(escapeRegex(trimmedSearch), 'i');
      const matchingCats = await Category.find({
        userId: req.user._id,
        name: regex,
      }).select('_id');
      const matchingCatIds = matchingCats.map((c) => c._id);

      if (matchingCatIds.length > 0 && !filter.categoryId) {
        filter.$or = [{ description: regex }, { categoryId: { $in: matchingCatIds } }];
      } else {
        filter.description = regex;
      }
    }

    const sortSpec = SORT_OPTIONS[sortBy] || SORT_OPTIONS.date_desc;

    let query = Transaction.find(filter)
      .populate('categoryId', 'name icon color type')
      .sort(sortSpec);

    if (limit !== undefined) {
      const parsedLimit = Number(limit);
      if (Number.isInteger(parsedLimit) && parsedLimit > 0) {
        query = query.limit(parsedLimit);
      }
    }

    const transactions = await query;
    return res.status(200).json({ transactions });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/transactions/summary
 * Return monthly totals (income, expenses, net balance, count), active budgets count, and 5 recent entries.
 */
const getTransactionSummary = async (req, res, next) => {
  try {
    const { month, year } = parseMonthYear(req.query.month, req.query.year);
    const { start, end } = getMonthRange(month, year);

    const [totalsAgg, recentTransactions, activeBudgetsCount] = await Promise.all([
      Transaction.aggregate([
        {
          $match: {
            userId: req.user._id,
            date: { $gte: start, $lt: end },
          },
        },
        {
          $group: {
            _id: '$type',
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
      ]),
      Transaction.find({ userId: req.user._id })
        .populate('categoryId', 'name icon color type')
        .sort({ date: -1, createdAt: -1 })
        .limit(5),
      Budget.countDocuments({ userId: req.user._id, month, year }),
    ]);

    let totalIncome = 0;
    let totalExpenses = 0;
    let transactionCount = 0;

    for (const row of totalsAgg) {
      if (row._id === 'income') totalIncome = row.total;
      if (row._id === 'expense') totalExpenses = row.total;
      transactionCount += row.count;
    }

    return res.status(200).json({
      month,
      year,
      totalIncome,
      totalExpenses,
      netBalance: totalIncome - totalExpenses,
      transactionCount,
      activeBudgetsCount,
      recentTransactions,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/transactions/:id
 * Fetch a single transaction owned by the authenticated user.
 */
const getTransactionById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid transaction ID' });
    }

    const transaction = await Transaction.findOne({ _id: id, userId: req.user._id }).populate(
      'categoryId',
      'name icon color type'
    );

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    return res.status(200).json({ transaction });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/transactions
 * Log a new income or expense transaction.
 */
const createTransaction = async (req, res, next) => {
  try {
    const { type, categoryId, amount, description, date } = req.body;

    if (type !== 'income' && type !== 'expense') {
      return res.status(400).json({ message: 'Transaction type must be income or expense' });
    }

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > MAX_AMOUNT) {
      return res
        .status(400)
        .json({ message: 'Amount must be between 0.01 and 9,999,999,999.99' });
    }

    await resolveValidatedCategory(req.user._id, categoryId, type);

    const parsedDate = date ? new Date(date) : new Date();
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: 'Please provide a valid date' });
    }
    if (type === 'expense' && parsedDate.getTime() > Date.now() + 24 * 60 * 60 * 1000) {
      return res.status(400).json({ message: 'Expense date cannot be in the future' });
    }

    const created = await Transaction.create({
      userId: req.user._id,
      categoryId,
      type,
      amount: Math.round(numericAmount * 100) / 100,
      description: description?.trim() || '',
      date: parsedDate,
    });

    const transaction = await created.populate('categoryId', 'name icon color type');
    return res.status(201).json({ transaction });
  } catch (err) {
    return next(err);
  }
};

/**
 * PUT /api/transactions/:id
 * Update an existing transaction owned by the authenticated user.
 */
const updateTransaction = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid transaction ID' });
    }

    const existing = await Transaction.findOne({ _id: id, userId: req.user._id });
    if (!existing) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    const nextType = req.body.type ?? existing.type;
    const nextCategoryId = req.body.categoryId ?? existing.categoryId.toString();

    if (nextType !== 'income' && nextType !== 'expense') {
      return res.status(400).json({ message: 'Transaction type must be income or expense' });
    }

    await resolveValidatedCategory(req.user._id, nextCategoryId, nextType);

    if (req.body.amount !== undefined) {
      const numericAmount = Number(req.body.amount);
      if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > MAX_AMOUNT) {
        return res
          .status(400)
          .json({ message: 'Amount must be between 0.01 and 9,999,999,999.99' });
      }
      existing.amount = Math.round(numericAmount * 100) / 100;
    }

    if (req.body.date !== undefined) {
      const parsedDate = new Date(req.body.date);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ message: 'Please provide a valid date' });
      }
      if (nextType === 'expense' && parsedDate.getTime() > Date.now() + 24 * 60 * 60 * 1000) {
        return res.status(400).json({ message: 'Expense date cannot be in the future' });
      }
      existing.date = parsedDate;
    }

    if (req.body.description !== undefined) {
      existing.description = req.body.description.trim();
    }

    existing.type = nextType;
    existing.categoryId = nextCategoryId;

    await existing.save();
    const transaction = await existing.populate('categoryId', 'name icon color type');
    return res.status(200).json({ transaction });
  } catch (err) {
    return next(err);
  }
};

/**
 * DELETE /api/transactions/:id
 * Delete a transaction owned by the authenticated user.
 */
const deleteTransaction = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid transaction ID' });
    }

    const deleted = await Transaction.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    return res.status(200).json({ message: 'Transaction deleted', id });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getTransactions,
  getTransactionSummary,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};
