const Category = require('../models/Category');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const DEFAULT_CATEGORIES = require('../config/defaultCategories');
const { isValidObjectId } = require('../utils/dateRange');

/**
 * GET /api/categories
 * Fetch all categories for the authenticated user, seeding defaults if empty.
 */
const getCategories = async (req, res, next) => {
  try {
    const totalCount = await Category.countDocuments({ userId: req.user._id });
    if (totalCount === 0) {
      await Category.insertMany(
        DEFAULT_CATEGORIES.map((cat) => ({
          ...cat,
          userId: req.user._id,
          isDefault: true,
        }))
      );
    }

    const filter = { userId: req.user._id };
    if (req.query.type === 'income' || req.query.type === 'expense') {
      filter.type = req.query.type;
    }

    const categories = await Category.find(filter).sort({ isDefault: -1, name: 1 });
    return res.status(200).json({ categories });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/categories
 * Create a custom category for the authenticated user.
 */
const createCategory = async (req, res, next) => {
  try {
    const { name, icon, color, type } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Category name is required' });
    }
    if (type !== 'income' && type !== 'expense') {
      return res.status(400).json({ message: 'Category type must be income or expense' });
    }

    const trimmedName = name.trim();
    const existing = await Category.findOne({
      userId: req.user._id,
      type,
      name: { $regex: `^${trimmedName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
    });

    if (existing) {
      return res.status(409).json({ message: `A ${type} category named "${trimmedName}" already exists` });
    }

    const category = await Category.create({
      userId: req.user._id,
      name: trimmedName,
      icon: icon?.trim() || 'Tag',
      color: color?.trim() || '#6366f1',
      type,
      isDefault: false,
    });

    return res.status(201).json({ category });
  } catch (err) {
    return next(err);
  }
};

/**
 * DELETE /api/categories/:id
 * Delete a user-defined category if not referenced by existing transactions or budgets.
 */
const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid category ID' });
    }

    const category = await Category.findOne({ _id: id, userId: req.user._id });
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    if (category.isDefault) {
      return res.status(400).json({ message: 'Default categories cannot be deleted' });
    }

    const [txCount, budgetCount] = await Promise.all([
      Transaction.countDocuments({ userId: req.user._id, categoryId: category._id }),
      Budget.countDocuments({ userId: req.user._id, categoryId: category._id }),
    ]);

    if (txCount > 0 || budgetCount > 0) {
      return res.status(400).json({
        message: 'Cannot delete a category linked to existing transactions or budgets',
      });
    }

    await category.deleteOne();
    return res.status(200).json({ message: 'Category deleted', id });
  } catch (err) {
    return next(err);
  }
};

module.exports = { getCategories, createCategory, deleteCategory };
