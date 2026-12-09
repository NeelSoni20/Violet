"use client";

import { useSearchParams } from "next/navigation";
import { CatalogView } from "@/components/store/CatalogView";
import type { ProductType } from "@/types/product";

export function ProductCatalogClient({
  initialProducts,
  pageSize = 4,
}: {
  initialProducts: ProductType[];
  pageSize?: number;
}) {
  const searchParams = useSearchParams();
  const rawParams = searchParams.toString();

  const search = (searchParams.get("search") ?? "").trim().toLowerCase();
  const category = (searchParams.get("category") ?? "").trim().toLowerCase();
  const subcategory = (searchParams.get("subcategory") ?? "")
    .trim()
    .toLowerCase();
  const brand = (searchParams.get("brand") ?? "").trim().toLowerCase();
  const minPriceRaw = searchParams.get("minPrice");
  const maxPriceRaw = searchParams.get("maxPrice");
  const sort = searchParams.get("sort") ?? "newest";
  const currentPage = Math.max(1, Number(searchParams.get("page")) || 1);

  const minPrice = minPriceRaw ? Number(minPriceRaw) : undefined;
  const maxPrice = maxPriceRaw ? Number(maxPriceRaw) : undefined;

  let filtered = [...initialProducts];

  if (category && category !== "all") {
    filtered = filtered.filter((p) => p.category.toLowerCase() === category);
  }
  if (subcategory && subcategory !== "all") {
    filtered = filtered.filter(
      (p) => p.subcategory.toLowerCase() === subcategory,
    );
  }
  if (brand && brand !== "all") {
    filtered = filtered.filter((p) => p.brand.toLowerCase() === brand);
  }
  if (search) {
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search) ||
        p.brand.toLowerCase().includes(search),
    );
  }
  if (minPrice !== undefined && !Number.isNaN(minPrice)) {
    filtered = filtered.filter((p) => p.price >= minPrice);
  }
  if (maxPrice !== undefined && !Number.isNaN(maxPrice)) {
    filtered = filtered.filter((p) => p.price <= maxPrice);
  }

  switch (sort) {
    case "price-asc":
      filtered.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      filtered.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      filtered.sort((a, b) => b.rating - a.rating);
      break;
    case "newest":
    default:
      filtered.sort(
        (a, b) =>
          new Date(b.createdAt ?? 0).getTime() -
          new Date(a.createdAt ?? 0).getTime(),
      );
      break;
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const start = (safePage - 1) * pageSize;
  const paginated = filtered.slice(start, start + pageSize);

  return (
    <CatalogView
      products={paginated}
      total={total}
      currentPage={safePage}
      pageSize={pageSize}
      rawParams={rawParams}
    />
  );
}
