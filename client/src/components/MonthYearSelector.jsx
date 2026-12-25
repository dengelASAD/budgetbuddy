import { MONTH_NAMES } from '../utils/constants';
import { useBudget } from '../context/BudgetContext';

const MonthYearSelector = () => {
  const { selectedMonth, selectedYear, setMonthYear } = useBudget();
  const currentYear = new Date().getUTCFullYear();
  const years = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];

  return (
    <div className="inline-flex items-center overflow-hidden rounded-md border border-[#E4E4DF] bg-white">
      <select
        aria-label="Select month"
        value={selectedMonth}
        onChange={(e) => setMonthYear(Number(e.target.value), selectedYear)}
        className="border-r border-[#E4E4DF] bg-transparent px-2.5 py-1.5 text-[13px] font-medium text-[#141413] focus:outline-none cursor-pointer"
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
        className="bg-transparent px-2.5 py-1.5 text-[13px] font-medium tabular-nums text-[#141413] focus:outline-none cursor-pointer"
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
