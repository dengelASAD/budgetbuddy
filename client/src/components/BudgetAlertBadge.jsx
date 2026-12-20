import { AlertOctagon, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { getBudgetStatus } from '../utils/budgetAlerts';

const ICONS = {
  safe: CheckCircle2,
  warning: AlertTriangle,
  exceeded: AlertOctagon,
};

const BudgetAlertBadge = ({ spent, monthlyLimit }) => {
  const status = getBudgetStatus(spent, monthlyLimit);
  const Icon = ICONS[status.level];

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${status.badgeClass}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {status.label}
    </span>
  );
};

export default BudgetAlertBadge;
