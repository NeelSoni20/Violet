import type { InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
};

export function Input({
  label,
  error,
  id,
  className = "",
  ...props
}: InputProps) {
  const inputId = id ?? props.name;
  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-[#141210]"
        >
          {label}
        </label>
      ) : null}
      <input
        id={inputId}
        className={`rounded-xl border border-[#d9cfc1] bg-[#fdfcfa] px-3.5 py-2 text-sm text-[#141210] placeholder-stone-400 transition-colors focus:border-orange-600 focus:bg-white focus:ring-2 focus:ring-orange-600/15 focus:outline-none ${className}`}
        {...props}
      />
      {error ? <p className="text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}
