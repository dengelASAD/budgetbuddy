const AuthAside = () => (
  <aside className="hidden flex-col justify-between bg-[#141413] p-10 text-white lg:flex lg:w-[46%] xl:w-[44%]">
    <div className="flex items-center gap-2.5">
      <svg width="22" height="22" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="16" height="16" rx="4" fill="#FFFFFF" />
        <path
          d="M6 12.5V8.5M10 12.5V6.5M14 12.5V10"
          stroke="#141413"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-[15px] font-semibold tracking-[-0.02em]">BudgetBuddy</span>
    </div>

    <div className="max-w-md space-y-8">
      <div>
        <h2 className="text-[30px] font-semibold leading-[1.2] tracking-[-0.03em] text-white">
          Clear accounting for your personal cashflow.
        </h2>
        <p className="mt-3 text-[14.5px] leading-relaxed text-[#A1A19B]">
          Log income and categorized expenses, set hard monthly caps, and spot overspending before
          it compounds.
        </p>
      </div>

      {/* Restrained static product preview */}
      <div className="overflow-hidden rounded-lg border border-white/10 bg-white/[0.04]">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-[11.5px] text-[#A1A19B]">
          <span>December 2026</span>
          <span className="font-medium text-white tabular-nums">Net +$2,840.00</span>
        </div>
        <div className="divide-y divide-white/[0.07] text-[12.5px]">
          {[
            { name: 'Food & Dining', spent: '$285.00', cap: '$400.00', pct: 71, bar: 'bg-white' },
            { name: 'Transport', spent: '$85.00', cap: '$100.00', pct: 85, bar: 'bg-[#F59E0B]' },
            { name: 'Utilities', spent: '$120.00', cap: '$100.00', pct: 100, bar: 'bg-[#F43F5E]' },
          ].map((row) => (
            <div key={row.name} className="px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="font-medium text-white/90">{row.name}</span>
                <span className="tabular-nums text-[#A1A19B]">
                  <span className="text-white">{row.spent}</span> / {row.cap}
                </span>
              </div>
              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
                <div className={`h-full rounded-full ${row.bar}`} style={{ width: `${row.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>

    <p className="text-[12px] text-[#73736E]">MERN-03 · Personal Finance &amp; Budget Tracker</p>
  </aside>
);

export default AuthAside;
