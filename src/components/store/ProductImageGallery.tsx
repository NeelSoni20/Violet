"use client";

import { useState } from "react";

export function ProductImageGallery({
  name,
  images,
}: {
  name: string;
  images: string[];
}) {
  const safeImages =
    images.length > 0 ? images : ["/globe.svg"];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const activeUrl = safeImages[selectedIndex] ?? safeImages[0];

  return (
    <div className="space-y-3">
      <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-stone-200 bg-white shadow-xs">
        <img
          src={activeUrl}
          alt={name}
          className="h-full w-full object-contain p-4"
        />
      </div>

      {safeImages.length > 1 ? (
        <div className="flex flex-wrap gap-2">
          {safeImages.map((url, idx) => (
            <button
              key={`${url}-${idx}`}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`h-16 w-16 overflow-hidden rounded-lg border bg-white p-1 transition-all cursor-pointer ${
                idx === selectedIndex
                  ? "border-orange-600 ring-2 ring-orange-200"
                  : "border-stone-200 hover:border-stone-400"
              }`}
            >
              <img
                src={url}
                alt={`${name} preview ${idx + 1}`}
                className="h-full w-full object-contain"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
