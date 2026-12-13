import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { useBudget } from '../context/BudgetContext';
import { CATEGORY_COLORS } from '../utils/constants';

const CategoryModal = ({ isOpen, onClose }) => {
  const { categories, addCategory, removeCategory } = useBudget();

  const [name, setName] = useState('');
  const [type, setType] = useState('expense');
  const [color, setColor] = useState(CATEGORY_COLORS[0]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await addCategory({ name: name.trim(), type, color });
      setName('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create category.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await removeCategory(id);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete category.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Manage Categories</h2>
            <p className="text-xs text-slate-500">
              Add custom categories or remove unused custom ones
            </p>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        <form
          onSubmit={handleCreate}
          className="mb-6 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            New Custom Category
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Category name"
              className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORY_COLORS.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  aria-label={`Select color ${swatch}`}
                  onClick={() => setColor(swatch)}
                  className={`h-6 w-6 rounded-full transition-transform cursor-pointer ${
                    color === swatch ? 'ring-2 ring-slate-900 ring-offset-2 scale-110' : ''
                  }`}
                  style={{ backgroundColor: swatch }}
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              {submitting ? 'Adding...' : 'Add Category'}
            </button>
          </div>
        </form>

        <div className="space-y-4">
          {['expense', 'income'].map((groupType) => {
            const list = categories.filter((c) => c.type === groupType);
            return (
              <div key={groupType}>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {groupType} Categories ({list.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {list.map((cat) => (
                    <span
                      key={cat._id}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-sm text-slate-700"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: cat.color || '#6366f1' }}
                      />
                      <span>{cat.name}</span>
                      {!cat.isDefault && (
                        <button
                          type="button"
                          aria-label={`Delete ${cat.name}`}
                          onClick={() => handleDelete(cat._id)}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CategoryModal;
