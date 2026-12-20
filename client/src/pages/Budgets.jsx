import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Check, PiggyBank, Tags, Trash2 } from 'lucide-react';
import { useBudget } from '../context/BudgetContext';
import { getBudgetStatus } from '../utils/budgetAlerts';
import { formatCurrency } from '../utils/constants';
import MonthYearSelector from '../components/MonthYearSelector';
import CategoryModal from '../components/CategoryModal';
import BudgetAlertBanner from '../components/BudgetAlertBanner';
import BudgetAlertBadge from '../components/BudgetAlertBadge';
import { SummaryCardsSkeleton } from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';

const MAX_LIMIT = 9999999999.99;

const Budgets = () => {
  const { categories, budgets, transactions, loadingData, saveBudget, removeBudget } = useBudget();

  const [draftLimits, setDraftLimits] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [catModalOpen, setCatModalOpen] = useState(false);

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

  const handleSaveCap = async (cat) => {
    const existingBudget = budgetByCategoryId.get(cat._id);
    const rawValue = draftLimits[cat._id] ?? existingBudget?.monthlyLimit ?? '';
    const limit = Number(rawValue);

    if (!rawValue || !Number.isFinite(limit) || limit <= 0) {
      setFieldErrors((prev) => ({ ...prev, [cat._id]: 'Cap must be greater than 0.' }));
      return;
    }
    if (limit > MAX_LIMIT) {
      setFieldErrors((prev) => ({
        ...prev,
        [cat._id]: 'Cap cannot exceed 9,999,999,999.99.',
      }));
      return;
    }

    setSavingId(cat._id);
    setFieldErrors((prev) => ({ ...prev, [cat._id]: '' }));
    try {
      await saveBudget({ categoryId: cat._id, monthlyLimit: Math.round(limit * 100) / 100 });
      setDraftLimits((prev) => {
        const next = { ...prev };
        delete next[cat._id];
        return next;
      });
      toast.success(
        existingBudget ? `Updated ${cat.name} cap` : `Set ${cat.name} budget cap`
      );
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save budget cap.';
      setFieldErrors((prev) => ({ ...prev, [cat._id]: msg }));
      toast.error(msg);
    } finally {
      setSavingId(null);
    }
  };

  const handleRemoveCap = async (budget, categoryName) => {
    setSavingId(budget._id);
    try {
      await removeBudget(budget._id);
      toast.success(`Removed ${categoryName} cap`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove budget cap.');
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
            Set monthly spending caps per expense category and monitor alert thresholds.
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

      {!loadingData && <BudgetAlertBanner budgets={budgets} showManageLink={false} />}

      {loadingData ? (
        <SummaryCardsSkeleton count={3} />
      ) : (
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
      )}

      {loadingData ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : expenseCategories.length === 0 ? (
        <EmptyState
          icon={PiggyBank}
          title="No expense categories available"
          description="Create an expense category to start setting monthly spending caps."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {expenseCategories.map((cat) => {
            const budget = budgetByCategoryId.get(cat._id);
            const spent = budget ? budget.spent : spentByCategoryId.get(cat._id) || 0;
            const limit = budget?.monthlyLimit || 0;
            const status = budget ? getBudgetStatus(spent, limit) : null;
            const inputValue =
              draftLimits[cat._id] !== undefined
                ? draftLimits[cat._id]
                : budget
                ? String(budget.monthlyLimit)
                : '';
            const fieldError = fieldErrors[cat._id];

            return (
              <div
                key={cat._id}
                className={`space-y-4 rounded-xl border p-5 shadow-xs transition-colors ${
                  status ? status.cardClass : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3.5 w-3.5 rounded-full"
                      style={{ backgroundColor: cat.color || '#6366f1' }}
                    />
                    <h2 className="font-semibold text-slate-900">{cat.name}</h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-600">
                      Spent: {formatCurrency(spent)}
                    </span>
                    {budget && <BudgetAlertBadge spent={spent} monthlyLimit={limit} />}
                  </div>
                </div>

                {budget && status && (
                  <div className="space-y-1.5">
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/70">
                      <div
                        className={`h-full rounded-full transition-all ${status.barClass}`}
                        style={{ width: `${status.clampedPercent}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-slate-600">
                      <span className={`font-semibold ${status.textClass}`}>
                        {status.percent}% of cap
                      </span>
                      <span>
                        {limit - spent >= 0
                          ? `${formatCurrency(limit - spent)} remaining`
                          : `${formatCurrency(spent - limit)} over cap`}
                      </span>
                    </div>
                  </div>
                )}

                <div>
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
                        onChange={(e) => {
                          setDraftLimits((prev) => ({ ...prev, [cat._id]: e.target.value }));
                          if (fieldError) {
                            setFieldErrors((prev) => ({ ...prev, [cat._id]: '' }));
                          }
                        }}
                        placeholder="Set monthly cap"
                        className={`w-full rounded-lg border bg-white py-2 pl-7 pr-3 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                          fieldError
                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                            : 'border-slate-300 focus:border-emerald-500 focus:ring-emerald-500/20'
                        }`}
                      />
                    </div>

                    <button
                      type="button"
                      disabled={savingId === cat._id}
                      onClick={() => handleSaveCap(cat)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                    >
                      <Check className="h-4 w-4" />
                      {savingId === cat._id ? 'Saving...' : budget ? 'Update' : 'Set'}
                    </button>

                    {budget && (
                      <button
                        type="button"
                        aria-label={`Remove cap for ${cat.name}`}
                        disabled={savingId === budget._id}
                        onClick={() => handleRemoveCap(budget, cat.name)}
                        className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-60 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  {fieldError && (
                    <p className="mt-1 text-xs font-medium text-rose-600">{fieldError}</p>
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
