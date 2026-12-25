import { getBudgetStatus } from '../utils/budgetAlerts';

const BudgetAlertBadge = ({ spent, monthlyLimit }) => {
  const status = getBudgetStatus(spent, monthlyLimit);

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${status.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
      {status.label}
    </span>
  );
};

export default BudgetAlertBadge;
