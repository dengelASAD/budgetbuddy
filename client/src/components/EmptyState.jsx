const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-xs">
    {Icon && <Icon className="mx-auto h-10 w-10 text-slate-300" />}
    <h2 className="mt-3 text-base font-semibold text-slate-800">{title}</h2>
    {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export default EmptyState;
