function StatCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-line bg-card p-5">
      <div className="flex items-center justify-between">
        <div className="h-4 w-24 rounded bg-line"></div>
        <div className="h-10 w-10 rounded-xl bg-line"></div>
      </div>
      <div className="mt-4 h-9 w-16 rounded bg-line"></div>
      <div className="mt-2 h-3 w-28 rounded bg-line"></div>
    </div>
  )
}

export default StatCardSkeleton