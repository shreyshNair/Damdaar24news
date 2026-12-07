const bar = "animate-pulse rounded bg-mist";

export function GridSkeleton() {
  return (
    <div aria-busy="true" aria-label="लोड हो रहा है" className="pt-10">
      <div className={`${bar} h-14 w-48`} />
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div>
          <div className={`${bar} aspect-[16/10] w-full`} />
          <div className={`${bar} mt-5 h-10 w-4/5`} />
          <div className={`${bar} mt-3 h-10 w-3/5`} />
        </div>
        <div className="space-y-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex gap-4">
              <div className="flex-1 space-y-2">
                <div className={`${bar} h-5 w-full`} />
                <div className={`${bar} h-5 w-2/3`} />
              </div>
              <div className={`${bar} aspect-[4/3] w-28`} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ArticleSkeleton() {
  return (
    <div aria-busy="true" aria-label="लोड हो रहा है" className="mx-auto max-w-[760px] px-4 pt-10">
      <div className={`${bar} h-4 w-24`} />
      <div className={`${bar} mt-4 h-12 w-full`} />
      <div className={`${bar} mt-3 h-12 w-3/4`} />
      <div className={`${bar} mt-8 aspect-[16/10] w-full`} />
      <div className="mt-8 space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={`${bar} h-4 w-full`} />
        ))}
      </div>
    </div>
  );
}
