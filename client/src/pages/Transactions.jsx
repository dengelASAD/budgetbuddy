import { ArrowLeftRight } from 'lucide-react';

const Transactions = () => (
  <div className="space-y-4">
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Transactions</h1>
      <p className="text-sm text-slate-500">
        Log, edit, filter, and search your income and categorized expenses.
      </p>
    </div>

    <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-xs">
      <ArrowLeftRight className="mx-auto h-10 w-10 text-emerald-500" />
      <h2 className="mt-3 text-base font-semibold text-slate-800">Transaction Workspace Ready</h2>
      <p className="mt-1 text-sm text-slate-500">
        Full Transaction CRUD API routes and interactive forms will be connected in Module 2.
      </p>
    </div>
  </div>
);

export default Transactions;
