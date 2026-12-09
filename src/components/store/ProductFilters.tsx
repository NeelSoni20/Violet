"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { ProductFilterOptions } from "@/types/product";

function ProductFiltersForm({
  options,
  initialParams,
}: {
  options: ProductFilterOptions;
  initialParams: string;
}) {
  const router = useRouter();
  const paramsObj = new URLSearchParams(initialParams);

  const [search, setSearch] = useState(paramsObj.get("search") ?? "");
  const [category, setCategory] = useState(paramsObj.get("category") ?? "all");
  const [subcategory, setSubcategory] = useState(
    paramsObj.get("subcategory") ?? "all",
  );
  const [brand, setBrand] = useState(paramsObj.get("brand") ?? "all");
  const [minPrice, setMinPrice] = useState(paramsObj.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(paramsObj.get("maxPrice") ?? "");
  const [sort, setSort] = useState(paramsObj.get("sort") ?? "newest");

  const availableSubcategories = options.subcategories.filter((entry) =>
    category === "all" ? true : entry.category === category,
  );

  function applyFilters(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (category && category !== "all") params.set("category", category);
    if (subcategory && subcategory !== "all") {
      params.set("subcategory", subcategory);
    }
    if (brand && brand !== "all") params.set("brand", brand);
    if (minPrice.trim()) params.set("minPrice", minPrice.trim());
    if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());
    if (sort && sort !== "newest") params.set("sort", sort);

    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  }

  function resetFilters() {
    setSearch("");
    setCategory("all");
    setSubcategory("all");
    setBrand("all");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    router.push("/products");
  }

  return (
    <form onSubmit={applyFilters} className="space-y-4">
      <Input
        label="Search"
        name="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search products..."
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="category" className="text-sm font-medium text-stone-800">
          Category
        </label>
        <select
          id="category"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setSubcategory("all");
          }}
          className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
        >
          <option value="all">All Categories</option>
          {options.categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="subcategory"
          className="text-sm font-medium text-stone-800"
        >
          Subcategory
        </label>
        <select
          id="subcategory"
          value={subcategory}
          onChange={(e) => setSubcategory(e.target.value)}
          className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
        >
          <option value="all">All Subcategories</option>
          {availableSubcategories.map((entry) => (
            <option
              key={`${entry.category}-${entry.subcategory}`}
              value={entry.subcategory}
            >
              {entry.subcategory}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="brand" className="text-sm font-medium text-stone-800">
          Brand
        </label>
        <select
          id="brand"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
        >
          <option value="all">All Brands</option>
          {options.brands.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <span className="block text-sm font-medium text-stone-800">
          Price Range (${options.priceRange.min} – ${options.priceRange.max})
        </span>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            step="1"
            aria-label="Minimum price"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder={`Min (${options.priceRange.min})`}
            className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
          />
          <input
            type="number"
            min="0"
            step="1"
            aria-label="Maximum price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder={`Max (${options.priceRange.max})`}
            className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="sort" className="text-sm font-medium text-stone-800">
          Sort By
        </label>
        <select
          id="sort"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
        >
          <option value="newest">Newest</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      <div className="flex gap-2 pt-1">
        <Button type="submit" className="flex-1">
          Apply
        </Button>
        <Button type="button" variant="secondary" onClick={resetFilters}>
          Reset
        </Button>
      </div>
    </form>
  );
}

export function ProductFilters({
  options,
}: {
  options: ProductFilterOptions;
}) {
  const searchParams = useSearchParams();
  const raw = searchParams.toString();

  return (
    <ProductFiltersForm key={raw} options={options} initialParams={raw} />
  );
}
