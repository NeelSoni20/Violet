import { z } from "zod";
import { ORDER_STATUS_LIST } from "@/types/order";

export const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters"),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number")
    .max(20, "Phone number is too long"),
  addressLine: z.string().trim().min(5, "Address line is required"),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  pincode: z
    .string()
    .trim()
    .min(4, "Pincode must be at least 4 characters")
    .max(12, "Pincode is too long"),
});

export const checkoutFormSchema = shippingAddressSchema;

export const createOrderSchema = z.object({
  shippingAddress: shippingAddressSchema,
  paymentMethod: z.literal("COD").default("COD"),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUS_LIST),
  reason: z.string().trim().max(500).optional(),
  note: z.string().trim().max(500).optional(),
});

export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;
export type CheckoutFormInput = z.infer<typeof checkoutFormSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
