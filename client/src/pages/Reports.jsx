import { BarChart3 } from 'lucide-react';

const Reports = () => (
  <div className="space-y-4">
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Reports &amp; Breakdown</h1>
      <p className="text-sm text-slate-500">
        Visual category spending breakdowns and 6-month income vs. expense trends.
      </p>
    </div>

    <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-xs">
      <BarChart3 className="mx-auto h-10 w-10 text-emerald-500" />
      <h2 className="mt-3 text-base font-semibold text-slate-800">Analytics Shell Ready</h2>
      <p className="mt-1 text-sm text-slate-500">
        Interactive Recharts doughnut and bar charts will be integrated in Module 3.
      </p>
    </div>
  </div>
);

export default Reports;
