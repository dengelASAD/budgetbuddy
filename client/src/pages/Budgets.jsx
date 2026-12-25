import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Check, SlidersHorizontal, Tags, Trash2 } from 'lucide-react';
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
      if (catId) map.set(catId, (map.get(catId) || 0) + tx.amount);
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
      setFieldErrors((prev) => ({ ...prev, [cat._id]: 'Cap exceeds maximum limit.' }));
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
      toast.success(existingBudget ? `Updated ${cat.name} cap` : `Set ${cat.name} cap`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save cap.';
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
      toast.error(err.response?.data?.message || 'Failed to remove cap.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 border-b border-[#E4E4DF] pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.025em] text-[#141413]">
            Budgets
          </h1>
          <p className="mt-0.5 text-[13.5px] text-[#5C5C57]">
            Set monthly spending caps. Alerts trigger at 75% (amber) and 100% (crimson).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MonthYearSelector />
          <button
            type="button"
            onClick={() => setCatModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4DF] bg-white px-3 py-1.5 text-[13px] font-medium text-[#141413] hover:bg-[#F0F0EC] cursor-pointer"
          >
            <Tags className="h-3.5 w-3.5" />
            Categories
          </button>
        </div>
      </header>

      {!loadingData && <BudgetAlertBanner budgets={budgets} showManageLink={false} />}

      {loadingData ? (
        <SummaryCardsSkeleton count={3} />
      ) : (
        <section className="grid grid-cols-1 divide-y divide-[#E4E4DF] overflow-hidden rounded-lg border border-[#E4E4DF] bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="p-5">
            <p className="text-[12px] font-medium text-[#5C5C57]">Active caps</p>
            <p className="mt-2 text-[24px] font-semibold tracking-[-0.03em] tabular-nums text-[#141413]">
              {budgets.length}
            </p>
          </div>
          <div className="p-5">
            <p className="text-[12px] font-medium text-[#5C5C57]">Total allocated</p>
            <p className="mt-2 text-[24px] font-semibold tracking-[-0.03em] tabular-nums text-[#141413]">
              {formatCurrency(totalBudgeted)}
            </p>
          </div>
          <div className="p-5">
            <p className="text-[12px] font-medium text-[#5C5C57]">Spent against caps</p>
            <p className="mt-2 text-[24px] font-semibold tracking-[-0.03em] tabular-nums text-[#141413]">
              {formatCurrency(totalSpentOnBudgets)}
            </p>
          </div>
        </section>
      )}

      {loadingData ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-36 animate-pulse rounded-lg border border-[#E4E4DF] bg-white" />
          ))}
        </div>
      ) : expenseCategories.length === 0 ? (
        <EmptyState
          icon={SlidersHorizontal}
          title="No expense categories"
          description="Create an expense category to start configuring monthly caps."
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
                className={`space-y-4 rounded-lg border p-5 transition-colors ${
                  status ? status.cardClass : 'border-[#E4E4DF] bg-white'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: cat.color || '#5C5C57' }}
                    />
                    <h2 className="text-[14px] font-semibold text-[#141413]">{cat.name}</h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[12.5px] tabular-nums text-[#5C5C57]">
                      {formatCurrency(spent)} spent
                    </span>
                    {budget && <BudgetAlertBadge spent={spent} monthlyLimit={limit} />}
                  </div>
                </div>

                {budget && status && (
                  <div className="space-y-1.5">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F0F0EC]">
                      <div
                        className={`h-full rounded-full transition-all ${status.barClass}`}
                        style={{ width: `${status.clampedPercent}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[12px] tabular-nums">
                      <span className={`font-medium ${status.textClass}`}>
                        {status.percent}% of cap
                      </span>
                      <span className="text-[#8C8C85]">
                        {limit - spent >= 0
                          ? `${formatCurrency(limit - spent)} left`
                          : `${formatCurrency(spent - limit)} over`}
                      </span>
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[13px] text-[#8C8C85]">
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
                        placeholder="Monthly cap"
                        className={`w-full rounded-md border bg-white py-1.5 pl-7 pr-3 text-[13.5px] tabular-nums text-[#141413] placeholder:text-[#A1A19B] focus:outline-none focus:ring-2 ${
                          fieldError
                            ? 'border-[#E11D48] focus:border-[#E11D48] focus:ring-[#E11D48]/15'
                            : 'border-[#D4D4CD] focus:border-[#141413] focus:ring-[#141413]/10'
                        }`}
                      />
                    </div>

                    <button
                      type="button"
                      disabled={savingId === cat._id}
                      onClick={() => handleSaveCap(cat)}
                      className="inline-flex items-center gap-1 rounded-md bg-[#141413] px-3 py-1.5 text-[13px] font-medium text-white hover:bg-[#2A2A27] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {savingId === cat._id ? 'Saving…' : budget ? 'Update' : 'Set'}
                    </button>

                    {budget && (
                      <button
                        type="button"
                        aria-label={`Remove cap for ${cat.name}`}
                        disabled={savingId === budget._id}
                        onClick={() => handleRemoveCap(budget, cat.name)}
                        className="rounded-md border border-[#E4E4DF] bg-white p-1.5 text-[#8C8C85] hover:border-[#FECDD3] hover:bg-[#FFF1F2] hover:text-[#BE123C] disabled:opacity-60 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  {fieldError && (
                    <p className="mt-1 text-[12px] font-medium text-[#BE123C]">{fieldError}</p>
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
