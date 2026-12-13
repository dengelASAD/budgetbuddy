import { useMemo, useState } from 'react';
import { Check, PiggyBank, Tags, Trash2 } from 'lucide-react';
import { useBudget } from '../context/BudgetContext';
import { formatCurrency } from '../utils/constants';
import MonthYearSelector from '../components/MonthYearSelector';
import CategoryModal from '../components/CategoryModal';

const Budgets = () => {
  const { categories, budgets, transactions, loadingData, saveBudget, removeBudget } = useBudget();

  const [draftLimits, setDraftLimits] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [error, setError] = useState('');

  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'expense'),
    [categories]
  );

  const budgetByCategoryId = useMemo(() => {
    const map = new Map();
    for (const b of budgets) {
      const catId = b.categoryId?._id || b.categoryId;
      if (catId) map.set(catId, b);
    }
    return map;
  }, [budgets]);

  const spentByCategoryId = useMemo(() => {
    const map = new Map();
    for (const tx of transactions) {
      if (tx.type !== 'expense') continue;
      const catId = tx.categoryId?._id || tx.categoryId;
      if (catId) {
        map.set(catId, (map.get(catId) || 0) + tx.amount);
      }
    }
    return map;
  }, [transactions]);

  const totalBudgeted = useMemo(
    () => budgets.reduce((sum, b) => sum + (b.monthlyLimit || 0), 0),
    [budgets]
  );

  const totalSpentOnBudgets = useMemo(
    () => budgets.reduce((sum, b) => sum + (b.spent || 0), 0),
    [budgets]
  );

  const handleSaveCap = async (categoryId) => {
    const existingBudget = budgetByCategoryId.get(categoryId);
    const rawValue = draftLimits[categoryId] ?? existingBudget?.monthlyLimit ?? '';
    const limit = Number(rawValue);

    if (!Number.isFinite(limit) || limit <= 0) {
      setError('Monthly spending cap must be greater than 0.');
      return;
    }

    setSavingId(categoryId);
    setError('');
    try {
      await saveBudget({ categoryId, monthlyLimit: limit });
      setDraftLimits((prev) => {
        const next = { ...prev };
        delete next[categoryId];
        return next;
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save budget cap.');
    } finally {
      setSavingId(null);
    }
  };

  const handleRemoveCap = async (budgetId) => {
    setSavingId(budgetId);
    setError('');
    try {
      await removeBudget(budgetId);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove budget cap.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Monthly Budgets</h1>
          <p className="text-sm text-slate-500">
            Set monthly spending caps per expense category and track usage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MonthYearSelector />
          <button
            type="button"
            onClick={() => setCatModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Tags className="h-4 w-4" />
            Categories
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-sm font-medium text-slate-500">Active Category Caps</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{budgets.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-sm font-medium text-slate-500">Total Monthly Cap</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{formatCurrency(totalBudgeted)}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-sm font-medium text-slate-500">Spent on Capped Categories</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatCurrency(totalSpentOnBudgets)}
          </p>
        </div>
      </div>

      {loadingData ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading budgets...
        </div>
      ) : expenseCategories.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <PiggyBank className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-2 text-sm text-slate-500">No expense categories available.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {expenseCategories.map((cat) => {
            const budget = budgetByCategoryId.get(cat._id);
            const spent = budget ? budget.spent : spentByCategoryId.get(cat._id) || 0;
            const limit = budget?.monthlyLimit || 0;
            const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
            const inputValue =
              draftLimits[cat._id] !== undefined
                ? draftLimits[cat._id]
                : budget
                ? String(budget.monthlyLimit)
                : '';

            return (
              <div
                key={cat._id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3.5 w-3.5 rounded-full"
                      style={{ backgroundColor: cat.color || '#6366f1' }}
                    />
                    <h2 className="font-semibold text-slate-900">{cat.name}</h2>
                  </div>
                  <span className="text-sm font-medium text-slate-600">
                    Spent: {formatCurrency(spent)}
                  </span>
                </div>

                {budget && (
                  <div className="space-y-1.5">
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>{Math.round((spent / limit) * 100)}% of cap</span>
                      <span>
                        {limit - spent >= 0
                          ? `${formatCurrency(limit - spent)} remaining`
                          : `${formatCurrency(spent - limit)} over cap`}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-slate-400">
                      $
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      aria-label={`Monthly cap for ${cat.name}`}
                      value={inputValue}
                      onChange={(e) =>
                        setDraftLimits((prev) => ({ ...prev, [cat._id]: e.target.value }))
                      }
                      placeholder="Set monthly cap"
                      className="w-full rounded-lg border border-slate-300 py-2 pl-7 pr-3 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={savingId === cat._id}
                    onClick={() => handleSaveCap(cat._id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
                  >
                    <Check className="h-4 w-4" />
                    {budget ? 'Update' : 'Set'}
                  </button>

                  {budget && (
                    <button
                      type="button"
                      aria-label={`Remove cap for ${cat.name}`}
                      disabled={savingId === budget._id}
                      onClick={() => handleRemoveCap(budget._id)}
                      className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CategoryModal isOpen={catModalOpen} onClose={() => setCatModalOpen(false)} />
    </div>
  );
};

export default Budgets;
