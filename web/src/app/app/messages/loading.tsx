export default function MessagesLoading() {
  return (
    <div className="space-y-4 pb-24">
      <div className="h-40 animate-pulse rounded-3xl bg-brand-100/70" />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="h-16 animate-pulse rounded-[22px] bg-white" />
        ))}
      </div>
      <div className="grid min-h-[420px] gap-3 lg:grid-cols-3">
        <div className="animate-pulse rounded-[24px] bg-white" />
        <div className="animate-pulse rounded-[24px] bg-white" />
        <div className="hidden animate-pulse rounded-[24px] bg-white lg:block" />
      </div>
    </div>
  );
}
