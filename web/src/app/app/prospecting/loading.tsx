export default function ProspectingLoading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-live="polite">
      <div className="h-48 animate-pulse rounded-[28px] bg-white/80" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-[76px] animate-pulse rounded-[22px] bg-white/80" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <div className="h-36 animate-pulse rounded-[24px] bg-white/80" />
          <div className="h-64 animate-pulse rounded-[24px] bg-white/80" />
        </div>
        <div className="h-80 animate-pulse rounded-[24px] bg-white/80" />
      </div>
    </div>
  );
}
