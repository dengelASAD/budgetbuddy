const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
      maxlength: [40, 'Category name cannot exceed 40 characters'],
    },
    icon: {
      type: String,
      trim: true,
      default: 'Tag',
    },
    color: {
      type: String,
      trim: true,
      default: '#6366f1',
    },
    type: {
      type: String,
      enum: {
        values: ['income', 'expense'],
        message: 'Category type must be either income or expense',
      },
      required: [true, 'Category type is required'],
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

categorySchema.index({ userId: 1, name: 1, type: 1 }, { unique: true });

module.exports = mongoose.model('Category', categorySchema);
