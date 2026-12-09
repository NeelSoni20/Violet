export default function ProductDetailLoading() {
  return (
    <div className="space-y-10 animate-pulse">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="aspect-[4/3] w-full rounded-xl border border-stone-200 bg-stone-100" />
        <div className="space-y-4">
          <div className="h-3 w-28 rounded bg-stone-200" />
          <div className="h-8 w-3/4 rounded bg-stone-200" />
          <div className="h-6 w-32 rounded bg-stone-200" />
          <div className="h-20 w-full rounded bg-stone-200" />
          <div className="h-10 w-56 rounded-lg bg-stone-200" />
        </div>
      </div>
      <div className="h-44 rounded-xl border border-stone-200 bg-white p-5" />
    </div>
  );
}
