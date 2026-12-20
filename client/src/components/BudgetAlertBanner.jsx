import { AlertOctagon, AlertTriangle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getAlertBudgets } from '../utils/budgetAlerts';
import { formatCurrency } from '../utils/constants';

const BudgetAlertBanner = ({ budgets, showManageLink = true }) => {
  const alerts = getAlertBudgets(budgets);
  if (alerts.length === 0) return null;

  const hasExceeded = alerts.some((a) => a.status.level === 'exceeded');
  const Icon = hasExceeded ? AlertOctagon : AlertTriangle;

  return (
    <div
      role="status"
      className={`rounded-xl border p-4 ${
        hasExceeded
          ? 'border-rose-200 bg-rose-50 text-rose-900'
          : 'border-amber-200 bg-amber-50 text-amber-900'
      }`}
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="flex items-start gap-3">
          <Icon
            className={`mt-0.5 h-5 w-5 shrink-0 ${
              hasExceeded ? 'text-rose-600' : 'text-amber-600'
            }`}
          />
          <div>
            <p className="text-sm font-bold">
              {hasExceeded
                ? 'Budget limit exceeded'
                : 'Approaching monthly budget limits'}
            </p>
            <p className="mt-1 text-xs leading-relaxed opacity-90">
              {alerts
                .map(
                  (a) =>
                    `${a.categoryId?.name || 'Category'} (${a.status.percent}% · ${formatCurrency(
                      a.spent
                    )} / ${formatCurrency(a.monthlyLimit)})`
                )
                .join('  •  ')}
            </p>
          </div>
        </div>

        {showManageLink && (
          <Link
            to="/budgets"
            className={`inline-flex shrink-0 items-center gap-1 text-xs font-semibold hover:underline ${
              hasExceeded ? 'text-rose-800' : 'text-amber-900'
            }`}
          >
            Review budgets <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
};

export default BudgetAlertBanner;
