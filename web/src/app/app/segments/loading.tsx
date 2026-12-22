export default function SegmentsLoading() {
  return (
    <div className="space-y-3 pb-16" aria-busy="true" aria-live="polite">
      <div className="h-40 animate-pulse rounded-3xl bg-[#6d28d9]/30" />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="h-16 animate-pulse rounded-[22px] bg-white" />
        ))}
      </div>
      <div className="grid gap-3 xl:grid-cols-3">
        <div className="h-72 animate-pulse rounded-[24px] bg-white" />
        <div className="h-72 animate-pulse rounded-[24px] bg-white" />
        <div className="h-72 animate-pulse rounded-[24px] bg-white" />
      </div>
    </div>
  );
}
