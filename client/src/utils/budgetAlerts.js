/**
 * Compute 3-level budget health status from spent vs. monthlyLimit.
 * Thresholds:
 *  - < 75%: Safe (forest green)
 *  - 75% to < 100%: Warning (amber)
 *  - >= 100%: Exceeded (crimson)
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
      label: 'Over limit',
      percent,
      clampedPercent,
      barClass: 'bg-[#BE123C]',
      dotClass: 'bg-[#BE123C]',
      badgeClass: 'border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]',
      cardClass: 'border-[#FECDD3] bg-white',
      textClass: 'text-[#BE123C]',
    };
  }

  if (rawPercent >= 75) {
    return {
      level: 'warning',
      label: 'Nearing limit',
      percent,
      clampedPercent,
      barClass: 'bg-[#D97706]',
      dotClass: 'bg-[#D97706]',
      badgeClass: 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]',
      cardClass: 'border-[#FDE68A] bg-white',
      textClass: 'text-[#B45309]',
    };
  }

  return {
    level: 'safe',
    label: 'On track',
    percent,
    clampedPercent,
    barClass: 'bg-[#141413]',
    dotClass: 'bg-[#15803D]',
    badgeClass: 'border-[#E4E4DF] bg-[#F6F6F4] text-[#5C5C57]',
    cardClass: 'border-[#E4E4DF] bg-white',
    textClass: 'text-[#5C5C57]',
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
