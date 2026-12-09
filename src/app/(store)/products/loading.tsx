export default function ProductsLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-7 w-32 rounded bg-stone-200" />
        <div className="h-4 w-16 rounded bg-stone-200" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className="space-y-3 rounded-xl border border-stone-200 bg-white p-5"
          >
            <div className="aspect-[4/3] w-full rounded-lg bg-stone-100" />
            <div className="h-3 w-20 rounded bg-stone-200" />
            <div className="h-5 w-3/4 rounded bg-stone-200" />
            <div className="h-9 w-full rounded-lg bg-stone-200" />
          </div>
        ))}
      </div>
    </div>
  );
}
