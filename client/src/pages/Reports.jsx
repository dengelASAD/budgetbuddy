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
import { BarChart3, PieChart as PieChartIcon, SlidersHorizontal } from 'lucide-react';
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
    <div className="rounded-md border border-[#E4E4DF] bg-[#141413] px-3 py-2 text-[12px] text-white shadow-lg">
      <div className="flex items-center gap-2 font-medium">
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
        {item.name}
      </div>
      <p className="mt-1 tabular-nums text-[#D4D4CD]">
        {formatCurrency(item.total)} ({item.percentage}%)
      </p>
    </div>
  );
};

const TrendTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-[#E4E4DF] bg-[#141413] px-3 py-2 text-[12px] text-white shadow-lg">
      <p className="font-medium text-white">{label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey} className="mt-1 flex items-center gap-2 tabular-nums text-[#D4D4CD]">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="capitalize">{entry.name}:</span>
          <strong className="font-semibold text-white">{formatCurrency(entry.value)}</strong>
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
      setError(err.response?.data?.message || 'Failed to load analytics.');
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
      <header className="flex flex-col justify-between gap-4 border-b border-[#E4E4DF] pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.025em] text-[#141413]">
            Analytics
          </h1>
          <p className="mt-0.5 text-[13.5px] text-[#5C5C57]">
            Category allocation and 6-month cashflow history ending {monthLabel}.
          </p>
        </div>
        <MonthYearSelector />
      </header>

      {!loadingBudgets && <BudgetAlertBanner budgets={budgets} />}

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-md border border-[#FECDD3] bg-[#FFF1F2] px-4 py-3 text-[13px] text-[#BE123C]">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadReport}
            className="rounded border border-[#FECDD3] bg-white px-2.5 py-1 text-[12px] font-semibold text-[#BE123C] cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {loadingReport ? (
        <SummaryCardsSkeleton />
      ) : (
        <section className="grid grid-cols-1 divide-y divide-[#E4E4DF] overflow-hidden rounded-lg border border-[#E4E4DF] bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
          <div className="p-5">
            <p className="text-[12px] font-medium text-[#5C5C57]">Income</p>
            <p className="mt-2 text-[24px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-[#15803D]">
              {formatCurrency(report.totalIncome)}
            </p>
          </div>
          <div className="p-5 sm:border-l sm:border-[#E4E4DF]">
            <p className="text-[12px] font-medium text-[#5C5C57]">Expenses</p>
            <p className="mt-2 text-[24px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-[#141413]">
              {formatCurrency(report.totalExpenses)}
            </p>
          </div>
          <div className="p-5 sm:border-t sm:border-[#E4E4DF] lg:border-l lg:border-t-0">
            <p className="text-[12px] font-medium text-[#5C5C57]">Net savings</p>
            <p
              className={`mt-2 text-[24px] font-semibold leading-none tracking-[-0.03em] tabular-nums ${
                netSavings >= 0 ? 'text-[#141413]' : 'text-[#BE123C]'
              }`}
            >
              {formatCurrency(netSavings)}
            </p>
          </div>
          <div className="p-5 sm:border-l sm:border-t sm:border-[#E4E4DF] lg:border-t-0">
            <p className="text-[12px] font-medium text-[#5C5C57]">Top category</p>
            <p className="mt-2 truncate text-[18px] font-semibold leading-none tracking-[-0.02em] text-[#141413]">
              {topCategory ? topCategory.name : '—'}
            </p>
            {topCategory && (
              <p className="mt-1.5 text-[12px] tabular-nums text-[#8C8C85]">
                {topCategory.percentage}% of spend
              </p>
            )}
          </div>
        </section>
      )}

      {loadingReport ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Expense Breakdown */}
          <section className="rounded-lg border border-[#E4E4DF] bg-white p-6">
            <div className="mb-5">
              <h2 className="text-[14px] font-semibold text-[#141413]">Expense breakdown</h2>
              <p className="mt-0.5 text-[12px] text-[#8C8C85]">
                Share of spending across categories in {monthLabel}
              </p>
            </div>

            {report.categoryBreakdown.length === 0 ? (
              <EmptyState
                icon={PieChartIcon}
                title="No expense data"
                description="Log an expense transaction to visualize category share."
              />
            ) : (
              <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
                <div className="h-56 w-full sm:col-span-5">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={report.categoryBreakdown}
                        dataKey="total"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={1.5}
                        stroke="none"
                      >
                        {report.categoryBreakdown.map((entry) => (
                          <Cell key={entry.categoryId || entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CategoryTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <ul className="space-y-2.5 text-[13px] sm:col-span-7">
                  {report.categoryBreakdown.map((item) => (
                    <li
                      key={item.categoryId || item.name}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="flex min-w-0 items-center gap-2 text-[#5C5C57]">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate">{item.name}</span>
                      </span>
                      <span className="shrink-0 tabular-nums font-medium text-[#141413]">
                        {formatCurrency(item.total)}{' '}
                        <span className="font-normal text-[#8C8C85]">{item.percentage}%</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* 6-Month Cashflow */}
          <section className="rounded-lg border border-[#E4E4DF] bg-white p-6">
            <div className="mb-5">
              <h2 className="text-[14px] font-semibold text-[#141413]">
                Cashflow trend (6 months)
              </h2>
              <p className="mt-0.5 text-[12px] text-[#8C8C85]">
                Income vs. expenses ending in {monthLabel}
              </p>
            </div>

            {report.monthlyTrend.every((m) => m.income === 0 && m.expenses === 0) ? (
              <EmptyState
                icon={BarChart3}
                title="No cashflow history"
                description="Transactions logged across recent months will appear here."
              />
            ) : (
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={report.monthlyTrend}
                    margin={{ top: 6, right: 6, left: -14, bottom: 0 }}
                    barGap={4}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#EAEAE5" vertical={false} />
                    <XAxis
                      dataKey="label"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11.5, fill: '#8C8C85' }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11.5, fill: '#8C8C85' }}
                    />
                    <Tooltip content={<TrendTooltip />} cursor={{ fill: '#F6F6F4' }} />
                    <Legend
                      iconType="circle"
                      iconSize={8}
                      wrapperStyle={{ fontSize: '12px', color: '#5C5C57' }}
                    />
                    <Bar dataKey="income" name="Income" fill="#15803D" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="expenses" name="Expenses" fill="#141413" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Budget Limit Status */}
      <section className="overflow-hidden rounded-lg border border-[#E4E4DF] bg-white">
        <div className="flex items-center justify-between border-b border-[#E4E4DF] px-5 py-3.5">
          <div>
            <h2 className="text-[14px] font-semibold text-[#141413]">
              Budget limit standing ({monthLabel})
            </h2>
            <p className="text-[12px] text-[#8C8C85]">
              &lt;75% on track · 75–99% nearing limit · ≥100% over limit
            </p>
          </div>
          <Link
            to="/budgets"
            className="text-[12.5px] font-medium text-[#5C5C57] hover:text-[#141413]"
          >
            Adjust caps
          </Link>
        </div>

        {loadingBudgets ? (
          <div className="grid animate-pulse grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-20 rounded-md bg-[#F6F6F4]" />
            ))}
          </div>
        ) : budgets.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={SlidersHorizontal}
              title="No caps configured for this period"
              description="Configure spending caps on the Budgets page to track alerts."
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
            {budgets.map((b) => {
              const status = getBudgetStatus(b.spent, b.monthlyLimit);
              return (
                <div
                  key={b._id}
                  className={`space-y-2.5 rounded-lg border p-4 ${status.cardClass}`}
                >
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
                      className={`h-full rounded-full ${status.barClass}`}
                      style={{ width: `${status.clampedPercent}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[12px] tabular-nums">
                    <span className={`font-medium ${status.textClass}`}>{status.percent}%</span>
                    <span className="text-[#8C8C85]">
                      <span className="font-medium text-[#141413]">{formatCurrency(b.spent)}</span>
                      {' / '}
                      {formatCurrency(b.monthlyLimit)}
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
