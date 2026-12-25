const Budget = require('../models/Budget');
const Category = require('../models/Category');
const Transaction = require('../models/Transaction');
const { parseMonthYear, getMonthRange, isValidObjectId } = require('../utils/dateRange');

const MAX_LIMIT = 9999999999.99;

/**
 * Compute spent totals per category for a user in a given month/year.
 */
const getSpentByCategoryMap = async (userId, month, year) => {
  const { start, end } = getMonthRange(month, year);
  const rows = await Transaction.aggregate([
    {
      $match: {
        userId,
        type: 'expense',
        date: { $gte: start, $lt: end },
      },
    },
    {
      $group: {
        _id: '$categoryId',
        spent: { $sum: '$amount' },
      },
    },
  ]);

  const spentMap = new Map();
  for (const row of rows) {
    spentMap.set(row._id.toString(), row.spent);
  }
  return spentMap;
};

/**
 * GET /api/budgets
 * Fetch all budget caps for the selected month/year along with current spent amounts.
 */
const getBudgets = async (req, res, next) => {
  try {
    const { month, year } = parseMonthYear(req.query.month, req.query.year);

    const [budgets, spentMap] = await Promise.all([
      Budget.find({ userId: req.user._id, month, year })
        .populate('categoryId', 'name icon color type')
        .sort({ createdAt: 1 }),
      getSpentByCategoryMap(req.user._id, month, year),
    ]);

    const enrichedBudgets = budgets.map((b) => {
      const obj = b.toObject();
      const catId = obj.categoryId?._id?.toString() || obj.categoryId?.toString();
      const spent = spentMap.get(catId) || 0;
      return {
        ...obj,
        spent,
        remaining: obj.monthlyLimit - spent,
      };
    });

    return res.status(200).json({ month, year, budgets: enrichedBudgets });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/budgets
 * Create or update (upsert) a monthly spending cap for an expense category.
 */
const upsertBudget = async (req, res, next) => {
  try {
    const { categoryId, monthlyLimit, month: rawMonth, year: rawYear } = req.body;

    if (!categoryId || !isValidObjectId(categoryId)) {
      return res.status(400).json({ message: 'Please select a valid category' });
    }

    const category = await Category.findOne({ _id: categoryId, userId: req.user._id });
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    if (category.type !== 'expense') {
      return res.status(400).json({ message: 'Budget caps can only be set on expense categories' });
    }

    const limitNum = Number(monthlyLimit);
    if (!Number.isFinite(limitNum) || limitNum <= 0 || limitNum > MAX_LIMIT) {
      return res
        .status(400)
        .json({ message: 'Monthly limit must be between 0.01 and 9,999,999,999.99' });
    }

    const { month, year } = parseMonthYear(rawMonth, rawYear);
    const roundedLimit = Math.round(limitNum * 100) / 100;

    const budget = await Budget.findOneAndUpdate(
      { userId: req.user._id, categoryId, month, year },
      { monthlyLimit: roundedLimit },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).populate('categoryId', 'name icon color type');

    const spentMap = await getSpentByCategoryMap(req.user._id, month, year);
    const spent = spentMap.get(categoryId.toString()) || 0;

    return res.status(201).json({
      budget: {
        ...budget.toObject(),
        spent,
        remaining: budget.monthlyLimit - spent,
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PUT /api/budgets/:id
 * Update an existing budget cap's monthlyLimit.
 */
const updateBudget = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid budget ID' });
    }

    const limitNum = Number(req.body.monthlyLimit);
    if (!Number.isFinite(limitNum) || limitNum <= 0 || limitNum > MAX_LIMIT) {
      return res
        .status(400)
        .json({ message: 'Monthly limit must be between 0.01 and 9,999,999,999.99' });
    }

    const budget = await Budget.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      { monthlyLimit: Math.round(limitNum * 100) / 100 },
      { new: true, runValidators: true }
    ).populate('categoryId', 'name icon color type');

    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }

    const spentMap = await getSpentByCategoryMap(req.user._id, budget.month, budget.year);
    const catId = budget.categoryId?._id?.toString() || budget.categoryId?.toString();
    const spent = spentMap.get(catId) || 0;

    return res.status(200).json({
      budget: {
        ...budget.toObject(),
        spent,
        remaining: budget.monthlyLimit - spent,
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * DELETE /api/budgets/:id
 * Delete a budget cap owned by the authenticated user.
 */
const deleteBudget = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid budget ID' });
    }

    const deleted = await Budget.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: 'Budget not found' });
    }

    return res.status(200).json({ message: 'Budget removed', id });
  } catch (err) {
    return next(err);
  }
};

module.exports = { getBudgets, upsertBudget, updateBudget, deleteBudget };
