export type ProductType = {
  _id?: string;
  id?: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subcategory: string;
  brand: string;
  image: string;
  images?: string[];
  variants?: string[];
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type ProductFilterParams = {
  category?: string;
  subcategory?: string;
  brand?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  isFeatured?: boolean;
  isActive?: boolean;
  sort?: "newest" | "price-asc" | "price-desc" | "rating";
  limit?: number;
  skip?: number;
};

export type ProductFilterOptions = {
  categories: string[];
  subcategories: { category: string; subcategory: string }[];
  brands: string[];
  priceRange: { min: number; max: number };
};

export type PaginatedProducts = {
  items: ProductType[];
  total: number;
  limit: number;
  skip: number;
};
