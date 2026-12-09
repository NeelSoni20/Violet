"use client";

export function QuantitySelector({
  quantity,
  max = 99,
  onChange,
}: {
  quantity: number;
  max?: number;
  onChange: (next: number) => void;
}) {
  const safeMax = Math.max(1, max);

  return (
    <div className="inline-flex items-center rounded-lg border border-stone-300 bg-white">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, quantity - 1))}
        disabled={quantity <= 1}
        aria-label="Decrease quantity"
        className="px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
      >
        -
      </button>
      <span
        aria-label="Selected quantity"
        className="min-w-10 text-center text-sm font-semibold text-stone-900"
      >
        {quantity}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(safeMax, quantity + 1))}
        disabled={quantity >= safeMax}
        aria-label="Increase quantity"
        className="px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
      >
        +
      </button>
    </div>
  );
}
