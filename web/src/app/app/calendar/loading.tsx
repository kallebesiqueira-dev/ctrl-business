export default function CalendarLoading() {
  return (
    <div className="space-y-3 pb-16" aria-busy="true" aria-live="polite">
      <div className="h-40 animate-pulse rounded-3xl bg-[#6d28d9]/30" />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-16 animate-pulse rounded-[22px] bg-white" />
        ))}
      </div>
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.38fr)_minmax(280px,1fr)]">
        <div className="h-72 animate-pulse rounded-[24px] bg-white" />
        <div className="h-72 animate-pulse rounded-[24px] bg-white" />
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div className="h-20 animate-pulse rounded-[22px] bg-white" />
        <div className="h-20 animate-pulse rounded-[22px] bg-white" />
        <div className="h-20 animate-pulse rounded-[22px] bg-white" />
      </div>
    </div>
  );
}
