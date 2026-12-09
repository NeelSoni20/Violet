"use client";

export function VariantSelector({
  variants,
  selected,
  onSelect,
}: {
  variants: string[];
  selected: string;
  onSelect: (variant: string) => void;
}) {
  if (variants.length === 0) return null;

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
        Option: <span className="text-stone-900">{selected}</span>
      </p>
      <div className="flex flex-wrap gap-2">
        {variants.map((variant) => {
          const active = variant === selected;
          return (
            <button
              key={variant}
              type="button"
              onClick={() => onSelect(variant)}
              aria-pressed={active}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "border-orange-600 bg-orange-50 text-orange-800"
                  : "border-[#d9cfc1] bg-white text-[#141210] hover:bg-[#fbf8f3]"
              }`}
            >
              {variant}
            </button>
          );
        })}
      </div>
    </div>
  );
}
