"use client";

import { useState, type ReactNode } from "react";

export function CollapsiblePanel({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between text-left cursor-pointer"
      >
        <span className="text-base font-semibold text-stone-900">{title}</span>
        <span className="text-xs font-medium text-orange-700">
          {open ? "Hide" : "Show"}
        </span>
      </button>
      {open ? <div className="mt-4">{children}</div> : null}
    </div>
  );
}
