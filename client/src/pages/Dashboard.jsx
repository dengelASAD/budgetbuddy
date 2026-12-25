import { useState } from 'react';
import { ArrowUpRight, Plus, Receipt, SlidersHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useBudget } from '../context/BudgetContext';
import { getBudgetStatus } from '../utils/budgetAlerts';
import { formatCurrency, formatDate, MONTH_NAMES } from '../utils/constants';
import MonthYearSelector from '../components/MonthYearSelector';
import TransactionModal from '../components/TransactionModal';
import BudgetAlertBanner from '../components/BudgetAlertBanner';
import BudgetAlertBadge from '../components/BudgetAlertBadge';
import { SummaryCardsSkeleton } from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';

const Dashboard = () => {
  const { user } = useAuth();
  const { summary, budgets, selectedMonth, selectedYear, loadingData, error, refreshAll } =
    useBudget();
  const [txModalOpen, setTxModalOpen] = useState(false);

  const monthLabel = `${MONTH_NAMES[selectedMonth - 1]} ${selectedYear}`;
  const netPositive = summary.netBalance >= 0;
  const savingsRate =
    summary.totalIncome > 0
      ? Math.round(((summary.totalIncome - summary.totalExpenses) / summary.totalIncome) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <header className="flex flex-col justify-between gap-4 border-b border-[#E4E4DF] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[12px] font-medium text-[#8C8C85]">{monthLabel}</p>
          <h1 className="mt-0.5 text-[24px] font-semibold tracking-[-0.025em] text-[#141413]">
            Overview
          </h1>
          <p className="mt-0.5 text-[13.5px] text-[#5C5C57]">
            Signed in as {user?.name}. Here is your cashflow and budget standing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MonthYearSelector />
          <button
            type="button"
            onClick={() => setTxModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#141413] px-3.5 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-[#2A2A27] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            New entry
          </button>
        </div>
      </header>

      {!loadingData && <BudgetAlertBanner budgets={budgets} />}

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-md border border-[#FECDD3] bg-[#FFF1F2] px-4 py-3 text-[13px] text-[#BE123C]">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => refreshAll()}
            className="rounded border border-[#FECDD3] bg-white px-2.5 py-1 text-[12px] font-semibold text-[#BE123C] hover:bg-[#FFF1F2] cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Unified KPI Strip */}
      {loadingData ? (
        <SummaryCardsSkeleton />
      ) : (
        <section className="grid grid-cols-1 divide-y divide-[#E4E4DF] overflow-hidden rounded-lg border border-[#E4E4DF] bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
          <div className="p-5">
            <p className="text-[12px] font-medium text-[#5C5C57]">Net balance</p>
            <p
              className={`mt-2 text-[26px] font-semibold leading-none tracking-[-0.03em] tabular-nums ${
                netPositive ? 'text-[#141413]' : 'text-[#BE123C]'
              }`}
            >
              {formatCurrency(summary.netBalance)}
            </p>
            <p className="mt-2 text-[12px] text-[#8C8C85] tabular-nums">
              {summary.totalIncome > 0 ? `${savingsRate}% savings rate` : 'No income logged'}
            </p>
          </div>

          <div className="p-5 sm:border-l sm:border-[#E4E4DF]">
            <p className="text-[12px] font-medium text-[#5C5C57]">Income</p>
            <p className="mt-2 text-[26px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-[#15803D]">
              {formatCurrency(summary.totalIncome)}
            </p>
            <p className="mt-2 text-[12px] text-[#8C8C85]">This month</p>
          </div>

          <div className="p-5 sm:border-t sm:border-[#E4E4DF] lg:border-l lg:border-t-0">
            <p className="text-[12px] font-medium text-[#5C5C57]">Expenses</p>
            <p className="mt-2 text-[26px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-[#141413]">
              {formatCurrency(summary.totalExpenses)}
            </p>
            <p className="mt-2 text-[12px] text-[#8C8C85] tabular-nums">
              {summary.transactionCount}{' '}
              {summary.transactionCount === 1 ? 'total entry' : 'total entries'}
            </p>
          </div>

          <div className="p-5 sm:border-l sm:border-t sm:border-[#E4E4DF] lg:border-t-0">
            <p className="text-[12px] font-medium text-[#5C5C57]">Active budget caps</p>
            <p className="mt-2 text-[26px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-[#141413]">
              {summary.activeBudgetsCount}
            </p>
            <p className="mt-2 text-[12px] text-[#8C8C85]">
              {budgets.filter((b) => getBudgetStatus(b.spent, b.monthlyLimit).level !== 'safe')
                .length > 0
                ? 'Attention required'
                : 'All caps on track'}
            </p>
          </div>
        </section>
      )}

      {/* Two-Column Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Transactions Ledger */}
        <section className="overflow-hidden rounded-lg border border-[#E4E4DF] bg-white lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#E4E4DF] px-5 py-3.5">
            <h2 className="text-[14px] font-semibold text-[#141413]">Recent ledger</h2>
            <Link
              to="/transactions"
              className="inline-flex items-center gap-0.5 text-[12.5px] font-medium text-[#5C5C57] transition-colors hover:text-[#141413]"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loadingData ? (
            <div className="animate-pulse divide-y divide-[#F0F0EC]">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between px-5 py-3.5">
                  <div className="h-3.5 w-36 rounded bg-[#EAEAE5]" />
                  <div className="h-3.5 w-16 rounded bg-[#EAEAE5]" />
                </div>
              ))}
            </div>
          ) : summary.recentTransactions.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={Receipt}
                title="No entries yet"
                description="Log your first income or expense to populate the ledger."
              />
            </div>
          ) : (
            <ul className="divide-y divide-[#F0F0EC]">
              {summary.recentTransactions.map((tx) => {
                const isIncome = tx.type === 'income';
                return (
                  <li
                    key={tx._id}
                    className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-[#FAF9F7]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: tx.categoryId?.color || '#5C5C57' }}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-medium text-[#141413]">
                          {tx.description || tx.categoryId?.name || 'Transaction'}
                        </p>
                        <p className="text-[12px] text-[#8C8C85]">
                          {tx.categoryId?.name} · {formatDate(tx.date)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 text-[13.5px] font-medium tabular-nums ${
                        isIncome ? 'text-[#15803D]' : 'text-[#141413]'
                      }`}
                    >
                      {isIncome ? '+' : '−'}
                      {formatCurrency(tx.amount)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Budget Caps Standing */}
        <section className="overflow-hidden rounded-lg border border-[#E4E4DF] bg-white lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#E4E4DF] px-5 py-3.5">
            <h2 className="text-[14px] font-semibold text-[#141413]">Budget caps</h2>
            <Link
              to="/budgets"
              className="inline-flex items-center gap-0.5 text-[12.5px] font-medium text-[#5C5C57] transition-colors hover:text-[#141413]"
            >
              Configure <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loadingData ? (
            <div className="animate-pulse divide-y divide-[#F0F0EC]">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="space-y-2 px-5 py-4">
                  <div className="h-3.5 w-28 rounded bg-[#EAEAE5]" />
                  <div className="h-1.5 w-full rounded bg-[#F0F0EC]" />
                </div>
              ))}
            </div>
          ) : budgets.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={SlidersHorizontal}
                title="No caps configured"
                description="Set monthly spending limits on expense categories."
              />
            </div>
          ) : (
            <ul className="divide-y divide-[#F0F0EC]">
              {budgets.map((b) => {
                const status = getBudgetStatus(b.spent, b.monthlyLimit);
                return (
                  <li key={b._id} className="space-y-2 px-5 py-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-2 text-[13.5px] font-medium text-[#141413]">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: b.categoryId?.color || '#5C5C57' }}
                        />
                        <span className="truncate">{b.categoryId?.name}</span>
                      </span>
                      <BudgetAlertBadge spent={b.spent} monthlyLimit={b.monthlyLimit} />
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F0F0EC]">
                      <div
                        className={`h-full rounded-full transition-all ${status.barClass}`}
                        style={{ width: `${status.clampedPercent}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[12px] tabular-nums text-[#8C8C85]">
                      <span className={status.level !== 'safe' ? `font-medium ${status.textClass}` : ''}>
                        {status.percent}% used
                      </span>
                      <span>
                        <span className="font-medium text-[#141413]">{formatCurrency(b.spent)}</span>
                        {' / '}
                        {formatCurrency(b.monthlyLimit)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <TransactionModal isOpen={txModalOpen} onClose={() => setTxModalOpen(false)} />
    </div>
  );
};

export default Dashboard;
