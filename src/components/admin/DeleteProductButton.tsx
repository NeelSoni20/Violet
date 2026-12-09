"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteProductAction } from "@/actions/product.actions";
import { Button } from "@/components/ui/Button";

export function DeleteProductButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleConfirmDelete() {
    setDeleting(true);
    setError("");
    try {
      const res = await deleteProductAction(productId);
      if (!res.success) {
        setError(res.message || "Failed to delete product");
        return;
      }
      setConfirming(false);
      router.refresh();
    } catch {
      setError("Error deleting product");
    } finally {
      setDeleting(false);
    }
  }

  if (confirming) {
    return (
      <div className="inline-flex flex-col items-end gap-1">
        <div className="inline-flex items-center gap-1.5">
          <Button
            type="button"
            variant="danger"
            className="px-2.5 py-1 text-xs"
            disabled={deleting}
            onClick={handleConfirmDelete}
            aria-label={`Confirm delete ${productName}`}
          >
            {deleting ? "Deleting..." : "Confirm"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="px-2.5 py-1 text-xs"
            disabled={deleting}
            onClick={() => {
              setConfirming(false);
              setError("");
            }}
          >
            Cancel
          </Button>
        </div>
        {error ? <span className="text-[11px] text-red-600">{error}</span> : null}
      </div>
    );
  }

  return (
    <Button
      type="button"
      variant="ghost"
      className="px-2.5 py-1 text-xs text-red-600 hover:bg-red-50"
      onClick={() => setConfirming(true)}
    >
      Delete
    </Button>
  );
}
