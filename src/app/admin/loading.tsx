export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className="h-24 rounded-xl border border-slate-200 bg-white p-5"
          />
        ))}
      </div>
      <div className="h-48 rounded-xl border border-slate-200 bg-white p-5" />
    </div>
  );
}
