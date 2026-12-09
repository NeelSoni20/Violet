export default function AccountLoading() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-7 w-40 rounded bg-stone-200" />
      <div className="space-y-3">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-20 rounded-xl border border-stone-200 bg-white p-5"
          />
        ))}
      </div>
    </div>
  );
}
