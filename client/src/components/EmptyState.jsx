const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="rounded-lg border border-dashed border-[#D4D4CD] bg-white/60 px-6 py-10 text-center">
    {Icon && (
      <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E4DF] bg-[#F6F6F4]">
        <Icon className="h-4 w-4 text-[#8C8C85]" />
      </div>
    )}
    <h3 className="mt-3 text-[13.5px] font-semibold text-[#141413]">{title}</h3>
    {description && (
      <p className="mx-auto mt-1 max-w-sm text-[12.5px] text-[#5C5C57]">{description}</p>
    )}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export default EmptyState;
