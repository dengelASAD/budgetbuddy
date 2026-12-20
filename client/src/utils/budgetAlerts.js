/**
 * Compute 3-level budget health status from spent vs. monthlyLimit.
 * Thresholds:
 *  - < 75%: Safe (green)
 *  - 75% to < 100%: Warning (amber)
 *  - >= 100%: Exceeded (red)
 */
export const getBudgetStatus = (spent, monthlyLimit) => {
  const safeLimit = Number(monthlyLimit) || 0;
  const safeSpent = Number(spent) || 0;
  const rawPercent = safeLimit > 0 ? (safeSpent / safeLimit) * 100 : 0;
  const percent = Math.round(rawPercent);
  const clampedPercent = Math.min(100, Math.max(0, rawPercent));

  if (rawPercent >= 100) {
    return {
      level: 'exceeded',
      label: 'Over budget!',
      percent,
      clampedPercent,
      barClass: 'bg-rose-600',
      badgeClass: 'border-rose-200 bg-rose-50 text-rose-700',
      cardClass: 'border-rose-200 bg-rose-50/40',
      textClass: 'text-rose-700',
    };
  }

  if (rawPercent >= 75) {
    return {
      level: 'warning',
      label: 'Nearing limit',
      percent,
      clampedPercent,
      barClass: 'bg-amber-500',
      badgeClass: 'border-amber-200 bg-amber-50 text-amber-800',
      cardClass: 'border-amber-200 bg-amber-50/40',
      textClass: 'text-amber-800',
    };
  }

  return {
    level: 'safe',
    label: 'On track',
    percent,
    clampedPercent,
    barClass: 'bg-emerald-500',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    cardClass: 'border-slate-200 bg-white',
    textClass: 'text-emerald-700',
  };
};

/**
 * Filter and sort active budgets that have reached >= 75% utilization.
 */
export const getAlertBudgets = (budgets = []) =>
  budgets
    .map((budget) => ({
      ...budget,
      status: getBudgetStatus(budget.spent, budget.monthlyLimit),
    }))
    .filter((item) => item.status.level !== 'safe')
    .sort((a, b) => b.status.percent - a.status.percent);
