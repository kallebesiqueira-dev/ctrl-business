export default function ProspectingLoading() {
  return (
    <div className="space-y-4 pb-24" aria-busy="true" aria-live="polite">
      <div className="h-48 animate-pulse rounded-[28px] bg-[#6d28d9]/30" />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-[76px] animate-pulse rounded-[22px] bg-white/80" />
        ))}
      </div>
      <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="h-72 animate-pulse rounded-[24px] bg-white/80" />
        <div className="h-72 animate-pulse rounded-[24px] bg-white/80" />
      </div>
    </div>
  );
}
