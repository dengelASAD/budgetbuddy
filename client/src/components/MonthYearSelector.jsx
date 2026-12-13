import { MONTH_NAMES } from '../utils/constants';
import { useBudget } from '../context/BudgetContext';

const MonthYearSelector = () => {
  const { selectedMonth, selectedYear, setMonthYear } = useBudget();
  const currentYear = new Date().getUTCFullYear();
  const years = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];

  return (
    <div className="flex items-center gap-2">
      <select
        aria-label="Select month"
        value={selectedMonth}
        onChange={(e) => setMonthYear(Number(e.target.value), selectedYear)}
        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
      >
        {MONTH_NAMES.map((name, idx) => (
          <option key={name} value={idx + 1}>
            {name}
          </option>
        ))}
      </select>

      <select
        aria-label="Select year"
        value={selectedYear}
        onChange={(e) => setMonthYear(selectedMonth, Number(e.target.value))}
        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
      >
        {years.map((yr) => (
          <option key={yr} value={yr}>
            {yr}
          </option>
        ))}
      </select>
    </div>
  );
};

export default MonthYearSelector;
