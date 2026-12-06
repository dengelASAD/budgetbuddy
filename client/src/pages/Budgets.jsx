import { PiggyBank } from 'lucide-react';

const Budgets = () => (
  <div className="space-y-4">
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Monthly Budgets</h1>
      <p className="text-sm text-slate-500">
        Set monthly spending caps per category and monitor threshold alerts.
      </p>
    </div>

    <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-xs">
      <PiggyBank className="mx-auto h-10 w-10 text-emerald-500" />
      <h2 className="mt-3 text-base font-semibold text-slate-800">Budget Settings Shell Ready</h2>
      <p className="mt-1 text-sm text-slate-500">
        Category spending caps (Module 2) and warning/exceeded indicators (Module 3) will live here.
      </p>
    </div>
  </div>
);

export default Budgets;
