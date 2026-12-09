import { Badge } from "@/components/ui/Badge";
import {
  getOrderStatusBadgeClass,
  getOrderStatusLabel,
} from "@/lib/order-status";
import type { OrderStatus } from "@/types/order";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge className={getOrderStatusBadgeClass(status)}>
      {getOrderStatusLabel(status)}
    </Badge>
  );
}
