export const ORDER_STATUS_LIST = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export type OrderStatus = (typeof ORDER_STATUS_LIST)[number];

export type OrderActorRole = "USER" | "ADMIN" | "SYSTEM";

export type OrderItemType = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  variant?: string;
};

export type ShippingAddressType = {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
};

export type OrderStatusHistoryItem = {
  status: OrderStatus;
  changedBy: string;
  changedByName?: string;
  role: OrderActorRole;
  note?: string;
  changedAt: string;
};

export type OrderType = {
  _id?: string;
  orderNumber: string;
  userId: string;
  customerName?: string;
  customerEmail?: string;
  items: OrderItemType[];
  shippingAddress: ShippingAddressType;
  paymentMethod: "COD";
  subtotal: number;
  shippingCost: number;
  tax: number;
  total: number;
  status: OrderStatus;
  deliveredAt?: string;
  statusHistory: OrderStatusHistoryItem[];
  createdAt?: string;
  updatedAt?: string;
};
