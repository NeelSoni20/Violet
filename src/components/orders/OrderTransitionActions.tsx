"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { transitionOrderStatusAction } from "@/actions/order.actions";
import { Button } from "@/components/ui/Button";
import {
  getAllowedTransitionsForRole,
  type OrderTransitionRule,
} from "@/lib/order-status";
import type { OrderActorRole, OrderStatus } from "@/types/order";

export function OrderTransitionActions({
  orderId,
  currentStatus,
  actorRole,
  deliveredAt,
}: {
  orderId: string;
  currentStatus: OrderStatus;
  actorRole: Exclude<OrderActorRole, "SYSTEM">;
  deliveredAt?: string;
}) {
  const router = useRouter();
  const allowed = getAllowedTransitionsForRole(
    currentStatus,
    actorRole,
    deliveredAt,
  );

  const [pendingRule, setPendingRule] = useState<OrderTransitionRule | null>(
    null,
  );
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const activePendingRule =
    pendingRule && allowed.some((rule) => rule.to === pendingRule.to)
      ? pendingRule
      : null;

  async function executeTransition(
    targetStatus: OrderStatus,
    trimmedReason?: string,
  ) {
    setSaving(true);
    setError("");
    setSuccessMessage("");

    try {
      const result = await transitionOrderStatusAction(
        orderId,
        targetStatus,
        trimmedReason,
      );

      if (!result.success) {
        setError(result.message || "Failed to update order status");
        return;
      }

      setPendingRule(null);
      setReason("");
      setSuccessMessage("Order status updated.");
      router.refresh();
    } catch {
      setError("Failed to update order status.");
    } finally {
      setSaving(false);
    }
  }

  function handleRuleClick(rule: OrderTransitionRule) {
    setError("");
    setSuccessMessage("");

    if (!rule.requiresReason) {
      void executeTransition(rule.to);
      return;
    }

    setPendingRule(rule);
    setReason("");
  }

  function handleReasonSubmit(event: FormEvent) {
    event.preventDefault();
    if (!activePendingRule) return;

    const trimmed = reason.trim();
    if (trimmed.length < 3) {
      setError("Please provide a short reason (at least 3 characters) to confirm.");
      return;
    }

    void executeTransition(activePendingRule.to, trimmed);
  }

  if (allowed.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      {!activePendingRule ? (
        <div className="flex flex-wrap items-center gap-2.5">
          {allowed.map((rule) => (
            <Button
              key={rule.to}
              type="button"
              variant={rule.variant}
              disabled={saving}
              onClick={() => handleRuleClick(rule)}
            >
              {saving && !rule.requiresReason ? "Updating..." : rule.actionLabel}
            </Button>
          ))}
        </div>
      ) : (
        <form
          onSubmit={handleReasonSubmit}
          className="space-y-3 rounded-lg border border-stone-200 bg-stone-50 p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`reason-${orderId}-${activePendingRule.to}`}
              className="text-sm font-medium text-stone-900"
            >
              Reason for {activePendingRule.actionLabel.toLowerCase()}
            </label>
            <span className="text-xs text-stone-500">Required</span>
          </div>
          <textarea
            id={`reason-${orderId}-${activePendingRule.to}`}
            rows={2}
            maxLength={300}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Enter a short reason..."
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
            required
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="submit"
              variant={activePendingRule.variant}
              disabled={saving}
            >
              {saving ? "Submitting..." : `Confirm ${activePendingRule.actionLabel}`}
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={saving}
              onClick={() => {
                setPendingRule(null);
                setReason("");
                setError("");
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {error ? (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}
      {successMessage ? (
        <p className="text-sm text-orange-700" role="status">
          {successMessage}
        </p>
      ) : null}
    </div>
  );
}
