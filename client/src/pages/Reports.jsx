import { useCallback, useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, PieChart as PieChartIcon, PiggyBank } from 'lucide-react';
import { Link } from 'react-router-dom';
import { fetchReportSummary } from '../api/budgetApi';
import { useBudget } from '../context/BudgetContext';
import { getBudgetStatus } from '../utils/budgetAlerts';
import { formatCurrency, MONTH_NAMES } from '../utils/constants';
import MonthYearSelector from '../components/MonthYearSelector';
import BudgetAlertBadge from '../components/BudgetAlertBadge';
import BudgetAlertBanner from '../components/BudgetAlertBanner';
import { ChartSkeleton, SummaryCardsSkeleton } from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';

const CategoryTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <div className="flex items-center gap-2 font-semibold text-slate-900">
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
        {item.name}
      </div>
      <p className="mt-1 text-slate-600">
        {formatCurrency(item.total)} ({item.percentage}%)
      </p>
    </div>
  );
};

const TrendTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-slate-900">{label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey} className="mt-1 flex items-center gap-2 text-slate-700">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="capitalize">{entry.name}:</span>
          <strong>{formatCurrency(entry.value)}</strong>
        </p>
      ))}
    </div>
  );
};

const Reports = () => {
  const { selectedMonth, selectedYear, budgets, loadingData: loadingBudgets } = useBudget();
  const [report, setReport] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    categoryBreakdown: [],
    monthlyTrend: [],
  });
  const [loadingReport, setLoadingReport] = useState(true);
  const [error, setError] = useState('');

  const loadReport = useCallback(async () => {
    setLoadingReport(true);
    setError('');
    try {
      const data = await fetchReportSummary({ month: selectedMonth, year: selectedYear });
      setReport(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load financial reports.');
    } finally {
      setLoadingReport(false);
    }
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const netSavings = (report.totalIncome || 0) - (report.totalExpenses || 0);
  const topCategory = report.categoryBreakdown[0];
  const monthLabel = `${MONTH_NAMES[selectedMonth - 1]} ${selectedYear}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reports &amp; Breakdown</h1>
          <p className="text-sm text-slate-500">
            Visual category spending breakdown and 6-month income vs. expense trend.
          </p>
        </div>
        <MonthYearSelector />
      </div>

      {!loadingBudgets && <BudgetAlertBanner budgets={budgets} />}

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadReport}
            className="rounded-md border border-rose-300 bg-white px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {loadingReport ? (
        <SummaryCardsSkeleton />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-sm font-medium text-slate-500">{monthLabel} Income</p>
            <p className="mt-2 text-2xl font-bold text-emerald-700">
              {formatCurrency(report.totalIncome)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-sm font-medium text-slate-500">{monthLabel} Expenses</p>
            <p className="mt-2 text-2xl font-bold text-rose-700">
              {formatCurrency(report.totalExpenses)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-sm font-medium text-slate-500">Net Savings</p>
            <p
              className={`mt-2 text-2xl font-bold ${
                netSavings >= 0 ? 'text-slate-900' : 'text-rose-700'
              }`}
            >
              {formatCurrency(netSavings)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-sm font-medium text-slate-500">Top Expense Category</p>
            <p className="mt-2 truncate text-lg font-bold text-slate-900">
              {topCategory ? `${topCategory.name} (${topCategory.percentage}%)` : '—'}
            </p>
          </div>
        </div>
      )}

      {loadingReport ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Expense Breakdown Doughnut Chart */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="mb-4">
              <h2 className="text-base font-bold text-slate-900">
                Expense Breakdown ({monthLabel})
              </h2>
              <p className="text-xs text-slate-500">
                Share of total monthly spending by category
              </p>
            </div>

            {report.categoryBreakdown.length === 0 ? (
              <EmptyState
                icon={PieChartIcon}
                title="No expenses for this month"
                description="Log an expense transaction to visualize your category breakdown."
              />
            ) : (
              <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={report.categoryBreakdown}
                        dataKey="total"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={56}
                        outerRadius={92}
                        paddingAngle={2}
                      >
                        {report.categoryBreakdown.map((entry) => (
                          <Cell key={entry.categoryId || entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CategoryTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <ul className="space-y-2.5 text-sm">
                  {report.categoryBreakdown.map((item) => (
                    <li
                      key={item.categoryId || item.name}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="flex min-w-0 items-center gap-2 text-slate-700">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate">{item.name}</span>
                      </span>
                      <span className="shrink-0 text-xs font-semibold text-slate-900">
                        {formatCurrency(item.total)}{' '}
                        <span className="font-normal text-slate-500">({item.percentage}%)</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* 6-Month Income vs Expense Bar Chart */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="mb-4">
              <h2 className="text-base font-bold text-slate-900">6-Month Income vs. Expenses</h2>
              <p className="text-xs text-slate-500">
                Monthly cashflow comparison ending in {monthLabel}
              </p>
            </div>

            {report.monthlyTrend.every((m) => m.income === 0 && m.expenses === 0) ? (
              <EmptyState
                icon={BarChart3}
                title="No cashflow history yet"
                description="Transactions logged across recent months will appear here."
              />
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={report.monthlyTrend} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                    <Tooltip content={<TrendTooltip />} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expenses" name="Expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Budget Alert Callout Cards */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Budget Limit Status ({monthLabel})
            </h2>
            <p className="text-xs text-slate-500">
              Green (&lt;75% safe), Amber (75%–99% nearing limit), Red (≥100% over budget)
            </p>
          </div>
          <Link
            to="/budgets"
            className="text-sm font-medium text-emerald-600 hover:text-emerald-700"
          >
            Adjust caps
          </Link>
        </div>

        {loadingBudgets ? (
          <div className="animate-pulse grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 rounded-xl bg-slate-100" />
            ))}
          </div>
        ) : budgets.length === 0 ? (
          <EmptyState
            icon={PiggyBank}
            title="No budget caps configured for this month"
            description="Set monthly spending caps on the Budgets page to track threshold alerts."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {budgets.map((b) => {
              const status = getBudgetStatus(b.spent, b.monthlyLimit);
              return (
                <div
                  key={b._id}
                  className={`space-y-2.5 rounded-xl border p-4 ${status.cardClass}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2 text-sm font-semibold text-slate-900">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: b.categoryId?.color || '#6366f1' }}
                      />
                      <span className="truncate">{b.categoryId?.name}</span>
                    </span>
                    <BudgetAlertBadge spent={b.spent} monthlyLimit={b.monthlyLimit} />
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/70">
                    <div
                      className={`h-full rounded-full ${status.barClass}`}
                      style={{ width: `${status.clampedPercent}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-slate-600">
                    <span className={`font-semibold ${status.textClass}`}>{status.percent}%</span>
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
  );
};

export default Reports;
