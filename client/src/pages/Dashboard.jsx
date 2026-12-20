import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  PiggyBank,
  Plus,
  Receipt,
  Wallet,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useBudget } from '../context/BudgetContext';
import { getBudgetStatus } from '../utils/budgetAlerts';
import { formatCurrency, formatDate } from '../utils/constants';
import MonthYearSelector from '../components/MonthYearSelector';
import TransactionModal from '../components/TransactionModal';
import BudgetAlertBanner from '../components/BudgetAlertBanner';
import BudgetAlertBadge from '../components/BudgetAlertBadge';
import { SummaryCardsSkeleton } from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';

const Dashboard = () => {
  const { user } = useAuth();
  const { summary, budgets, loadingData, error, refreshAll } = useBudget();
  const [txModalOpen, setTxModalOpen] = useState(false);

  const netPositive = summary.netBalance >= 0;

  const summaryCards = [
    {
      label: 'Monthly Income',
      value: formatCurrency(summary.totalIncome),
      icon: ArrowDownLeft,
      accent: 'text-emerald-600 bg-emerald-50',
      valueClass: 'text-emerald-700',
    },
    {
      label: 'Monthly Expenses',
      value: formatCurrency(summary.totalExpenses),
      icon: ArrowUpRight,
      accent: 'text-rose-600 bg-rose-50',
      valueClass: 'text-rose-700',
    },
    {
      label: 'Net Balance',
      value: formatCurrency(summary.netBalance),
      icon: Wallet,
      accent: 'text-blue-600 bg-blue-50',
      valueClass: netPositive ? 'text-slate-900' : 'text-rose-700',
    },
    {
      label: 'Transactions / Caps',
      value: `${summary.transactionCount} · ${summary.activeBudgetsCount} caps`,
      icon: PiggyBank,
      accent: 'text-amber-600 bg-amber-50',
      valueClass: 'text-slate-900',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name}</h1>
          <p className="text-sm text-slate-500">
            Track your monthly income, expenses, and category spending caps.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <MonthYearSelector />
          <button
            type="button"
            onClick={() => setTxModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Transaction
          </button>
        </div>
      </div>

      {!loadingData && <BudgetAlertBanner budgets={budgets} />}

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => refreshAll()}
            className="rounded-md border border-rose-300 bg-white px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {loadingData ? (
        <SummaryCardsSkeleton />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {summaryCards.map(({ label, value, icon: Icon, accent, valueClass }) => (
            <div key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">{label}</p>
                <span className={`rounded-lg p-2 ${accent}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className={`mt-3 text-2xl font-bold ${valueClass}`}>{value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Recent Transactions Widget */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Recent Transactions</h2>
            <Link
              to="/transactions"
              className="inline-flex items-center gap-1 text-sm font-medium text-emerald-600 hover:text-emerald-700"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loadingData ? (
            <div className="animate-pulse space-y-3 py-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-10 rounded-lg bg-slate-100" />
              ))}
            </div>
          ) : summary.recentTransactions.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="No transactions yet"
              description="Add your first income or expense to populate your dashboard."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {summary.recentTransactions.map((tx) => {
                const isIncome = tx.type === 'income';
                return (
                  <li key={tx._id} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: tx.categoryId?.color || '#6366f1' }}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {tx.description || tx.categoryId?.name || 'Transaction'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {tx.categoryId?.name} · {formatDate(tx.date)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 text-sm font-semibold ${
                        isIncome ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {isIncome ? '+' : '-'}
                      {formatCurrency(tx.amount)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Budget Caps Preview */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Monthly Budget Caps</h2>
            <Link
              to="/budgets"
              className="inline-flex items-center gap-1 text-sm font-medium text-emerald-600 hover:text-emerald-700"
            >
              Manage <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loadingData ? (
            <div className="animate-pulse space-y-3 py-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-12 rounded-lg bg-slate-100" />
              ))}
            </div>
          ) : budgets.length === 0 ? (
            <EmptyState
              icon={PiggyBank}
              title="No budget caps set"
              description="Set monthly limits on expense categories to track spending."
            />
          ) : (
            <div className="space-y-4">
              {budgets.map((b) => {
                const status = getBudgetStatus(b.spent, b.monthlyLimit);
                return (
                  <div key={b._id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="flex min-w-0 items-center gap-2 font-medium text-slate-800">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: b.categoryId?.color || '#6366f1' }}
                        />
                        <span className="truncate">{b.categoryId?.name}</span>
                      </span>
                      <BudgetAlertBadge spent={b.spent} monthlyLimit={b.monthlyLimit} />
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all ${status.barClass}`}
                        style={{ width: `${status.clampedPercent}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>{status.percent}% used</span>
                      <span>
                        {formatCurrency(b.spent)} / {formatCurrency(b.monthlyLimit)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <TransactionModal isOpen={txModalOpen} onClose={() => setTxModalOpen(false)} />
    </div>
  );
};

export default Dashboard;
