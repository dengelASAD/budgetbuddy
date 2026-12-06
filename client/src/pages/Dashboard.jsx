import { ArrowDownLeft, ArrowUpRight, PiggyBank, Receipt, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/constants';

const SUMMARY_CARDS = [
  { label: 'Monthly Income', value: 0, icon: ArrowDownLeft, accent: 'text-emerald-600 bg-emerald-50' },
  { label: 'Monthly Expenses', value: 0, icon: ArrowUpRight, accent: 'text-rose-600 bg-rose-50' },
  { label: 'Net Balance', value: 0, icon: Wallet, accent: 'text-blue-600 bg-blue-50' },
  { label: 'Active Budgets', value: '0', icon: PiggyBank, accent: 'text-amber-600 bg-amber-50', isCount: true },
];

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name}</h1>
          <p className="text-sm text-slate-500">
            Module 1 Foundation &amp; UI is active. Transaction &amp; budget data wiring arrives in Module 2.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/transactions"
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            Go to Transactions
          </Link>
          <Link
            to="/budgets"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Set Budgets
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SUMMARY_CARDS.map(({ label, value, icon: Icon, accent, isCount }) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">{label}</p>
              <span className={`rounded-lg p-2 ${accent}`}>
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {isCount ? value : formatCurrency(value)}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <Receipt className="mx-auto h-10 w-10 text-slate-300" />
        <h2 className="mt-3 text-base font-semibold text-slate-800">No transactions yet</h2>
        <p className="mt-1 text-sm text-slate-500">
          Your recent income, expenses, and budget alert indicators will appear here in Module 2 &amp; 3.
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
