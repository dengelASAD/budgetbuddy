import { AlertTriangle, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getAlertBudgets } from '../utils/budgetAlerts';
import { formatCurrency } from '../utils/constants';

const BudgetAlertBanner = ({ budgets, showManageLink = true }) => {
  const alerts = getAlertBudgets(budgets);
  if (alerts.length === 0) return null;

  const hasExceeded = alerts.some((a) => a.status.level === 'exceeded');

  return (
    <div
      role="status"
      className={`flex flex-col justify-between gap-2.5 rounded-lg border px-4 py-3 sm:flex-row sm:items-center ${
        hasExceeded
          ? 'border-[#FECDD3] bg-[#FFF1F2] text-[#881337]'
          : 'border-[#FDE68A] bg-[#FFFBEB] text-[#78350F]'
      }`}
    >
      <div className="flex items-start gap-2.5 sm:items-center">
        <AlertTriangle
          className={`mt-0.5 h-4 w-4 shrink-0 sm:mt-0 ${
            hasExceeded ? 'text-[#BE123C]' : 'text-[#B45309]'
          }`}
        />
        <p className="text-[12.5px] leading-snug">
          <span className="font-semibold">
            {hasExceeded ? 'Budget exceeded: ' : 'Nearing budget limit: '}
          </span>
          <span className="tabular-nums opacity-90">
            {alerts
              .map(
                (a) =>
                  `${a.categoryId?.name || 'Category'} ${a.status.percent}% (${formatCurrency(
                    a.spent
                  )} / ${formatCurrency(a.monthlyLimit)})`
              )
              .join('  ·  ')}
          </span>
        </p>
      </div>

      {showManageLink && (
        <Link
          to="/budgets"
          className="inline-flex shrink-0 items-center gap-0.5 text-[12px] font-semibold underline-offset-2 hover:underline"
        >
          Manage <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
};

export default BudgetAlertBanner;
