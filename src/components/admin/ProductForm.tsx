"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { ActionResult } from "@/actions/auth.actions";
import { createProductAction } from "@/actions/product.actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  productFormSchema,
  type ProductFormValues,
  type ProductInput,
} from "@/lib/validations/product.schema";
import type { ProductType } from "@/types/product";

export function ProductForm({
  product,
  submitAction,
}: {
  product?: ProductType;
  submitAction?: (payload: FormData | ProductInput) => Promise<ActionResult>;
}) {
  const router = useRouter();
  const isEditing = Boolean(product?._id);

  const initialImages =
    product?.images && product.images.length > 0
      ? product.images
      : product?.image
        ? [product.image]
        : ["/globe.svg"];

  const [newImageUrl, setNewImageUrl] = useState("");
  const [newVariant, setNewVariant] = useState("");
  const [serverError, setServerError] = useState("");

  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: product?.name ?? "",
      slug: product?.slug ?? "",
      description: product?.description ?? "",
      price: product?.price ?? 0,
      stock: product?.stock ?? 0,
      category: product?.category ?? "electronics",
      subcategory: product?.subcategory ?? "",
      brand: product?.brand ?? "",
      image: initialImages[0] ?? "/globe.svg",
      images: initialImages,
      variants: product?.variants ?? [],
      isFeatured: product?.isFeatured ?? false,
      isActive: product?.isActive ?? true,
    },
  });

  const images = useWatch({ control, name: "images" }) ?? [];
  const variants = useWatch({ control, name: "variants" }) ?? [];

  function handleAddImage() {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    const currentImages = getValues("images");
    const next = Array.from(new Set([...currentImages, trimmed]));
    setValue("images", next, { shouldDirty: true });
    const currentPrimary = getValues("image");
    if (!currentPrimary || currentPrimary === "/globe.svg") {
      setValue("image", next[0], { shouldDirty: true });
    }
    setNewImageUrl("");
  }

  function handleRemoveImage(urlToRemove: string) {
    const next = getValues("images").filter((u) => u !== urlToRemove);
    setValue("images", next, { shouldDirty: true });
    setValue("image", next[0] ?? "/globe.svg", { shouldDirty: true });
  }

  function handleAddVariant() {
    const trimmed = newVariant.trim();
    if (!trimmed) return;
    const currentVariants = getValues("variants");
    if (!currentVariants.includes(trimmed)) {
      setValue("variants", [...currentVariants, trimmed], { shouldDirty: true });
    }
    setNewVariant("");
  }

  function handleRemoveVariant(variantToRemove: string) {
    setValue(
      "variants",
      getValues("variants").filter((v) => v !== variantToRemove),
      { shouldDirty: true },
    );
  }

  async function onSubmit(values: ProductFormValues) {
    setServerError("");

    const cleanedImages = values.images.map((s) => s.trim()).filter(Boolean);
    const primaryImage =
      values.image.trim() || cleanedImages[0] || "/globe.svg";
    const finalImages =
      cleanedImages.length > 0 ? cleanedImages : [primaryImage];

    const payload: ProductInput = {
      name: values.name.trim(),
      slug: values.slug.trim() ? values.slug.trim().toLowerCase() : undefined,
      description: values.description.trim(),
      price: values.price,
      stock: values.stock,
      category: values.category.trim().toLowerCase(),
      subcategory: values.subcategory.trim().toLowerCase(),
      brand: values.brand.trim(),
      image: primaryImage,
      images: finalImages,
      variants: values.variants.map((v) => v.trim()).filter(Boolean),
      isFeatured: values.isFeatured,
      isActive: values.isActive,
    };

    try {
      const action = submitAction ?? createProductAction;
      const result = await action(payload);
      if (!result.success) {
        const fieldError = result.errors
          ? Object.values(result.errors).flat().find(Boolean)
          : undefined;
        setServerError(fieldError || result.message || "Failed to save product");
        return;
      }

      router.push("/admin/products");
      router.refresh();
    } catch {
      setServerError("Failed to save product.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Name"
          {...register("name")}
          error={errors.name?.message}
          placeholder="Wireless Headphones"
        />
        <Input
          label="Slug (optional)"
          {...register("slug")}
          error={errors.slug?.message}
          placeholder="wireless-headphones"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Input
          label="Price"
          type="number"
          step="0.01"
          min="0"
          {...register("price", { valueAsNumber: true })}
          error={errors.price?.message}
        />
        <Input
          label="Stock"
          type="number"
          min="0"
          {...register("stock", { valueAsNumber: true })}
          error={errors.stock?.message}
        />
        <Input
          label="Category"
          {...register("category")}
          error={errors.category?.message}
        />
        <Input
          label="Subcategory"
          {...register("subcategory")}
          error={errors.subcategory?.message}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Brand"
          {...register("brand")}
          error={errors.brand?.message}
        />
        <Input
          label="Primary Image URL"
          {...register("image")}
          error={errors.image?.message}
        />
      </div>

      <div className="space-y-2 rounded-lg border border-stone-200 bg-stone-50/70 p-4">
        <label className="text-sm font-medium text-stone-800">
          Product Images (URLs)
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={newImageUrl}
            onChange={(e) => setNewImageUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddImage();
              }
            }}
            placeholder="/product-image.avif or https://..."
            className="flex-1 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
          />
          <Button type="button" variant="secondary" onClick={handleAddImage}>
            + Add Image
          </Button>
        </div>

        {images.length > 0 ? (
          <ul className="space-y-1.5 pt-1">
            {images.map((url, idx) => (
              <li
                key={`${url}-${idx}`}
                className="flex items-center justify-between gap-2 rounded border border-stone-200 bg-white px-3 py-1.5 text-xs"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <img
                    src={url}
                    alt={`Image ${idx + 1}`}
                    className="h-7 w-7 shrink-0 rounded object-contain"
                  />
                  <span className="truncate text-stone-700">{url}</span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setValue("image", url)}
                    className="text-orange-700 hover:underline cursor-pointer"
                  >
                    Set Primary
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(url)}
                    className="text-red-600 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="space-y-2 rounded-lg border border-stone-200 bg-stone-50/70 p-4">
        <label className="text-sm font-medium text-stone-800">Variants</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={newVariant}
            onChange={(e) => setNewVariant(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddVariant();
              }
            }}
            placeholder="e.g. Matte Black, Silver, M, L..."
            className="flex-1 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
          />
          <Button type="button" variant="secondary" onClick={handleAddVariant}>
            + Add Variant
          </Button>
        </div>

        {variants.length > 0 ? (
          <div className="flex flex-wrap gap-2 pt-1">
            {variants.map((variant) => (
              <span
                key={variant}
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-medium text-stone-800"
              >
                {variant}
                <button
                  type="button"
                  onClick={() => handleRemoveVariant(variant)}
                  className="text-stone-400 hover:text-red-600 cursor-pointer"
                  aria-label={`Remove variant ${variant}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-stone-500">
            Optional. Leave empty for default Standard variant.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="description"
          className="text-sm font-medium text-stone-800"
        >
          Description
        </label>
        <textarea
          id="description"
          rows={3}
          {...register("description")}
          className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
        />
        {errors.description?.message ? (
          <p className="text-xs text-red-600">{errors.description.message}</p>
        ) : null}
      </div>

      <div className="flex items-center gap-6 text-sm text-stone-700">
        <label className="flex items-center gap-2">
          <input type="checkbox" {...register("isFeatured")} />
          Featured
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" {...register("isActive")} />
          Active (visible on storefront)
        </label>
      </div>

      {serverError ? (
        <p className="text-sm text-red-600" role="alert">
          {serverError}
        </p>
      ) : null}

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Saving..."
            : isEditing
              ? "Update Product"
              : "Create Product"}
        </Button>
      </div>
    </form>
  );
}
