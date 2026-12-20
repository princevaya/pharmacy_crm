import mongoose from "mongoose";
import { z } from "zod";
import {
  PRESCRIPTION_FULFILLMENT_TYPES,
  PRESCRIPTION_STATUSES,
} from "./prescription.types.js";

const optionalNullableText = (max: number) =>
  z
    .union([
      z.string().trim().max(max).transform((v) => (v.length > 0 ? v : null)),
      z.null(),
    ])
    .optional();

export const createPrescriptionSchema = z
  .object({
    patientName: z
      .string()
      .trim()
      .min(2, "Patient name must be at least 2 characters.")
      .max(120),
    phone: z
      .string()
      .trim()
      .min(8, "Phone number must be at least 8 characters.")
      .max(20),
    email: optionalNullableText(254),
    fulfillmentType: z.enum(PRESCRIPTION_FULFILLMENT_TYPES).default("DELIVERY"),
    deliveryAddress: optionalNullableText(300),
    city: optionalNullableText(100),
    state: optionalNullableText(100),
    pincode: optionalNullableText(12),
    deliveryWithin15Km: z
      .union([z.boolean(), z.enum(["true", "false"]).transform((v) => v === "true")])
      .default(true),
    customerNotes: optionalNullableText(500),
    orderId: z
      .string()
      .trim()
      .refine((v) => mongoose.isValidObjectId(v), "Invalid orderId.")
      .optional()
      .nullable(),
  })
  .superRefine((data, ctx) => {
    if (
      data.fulfillmentType === "DELIVERY" &&
      data.deliveryAddress &&
      data.deliveryAddress.length < 5
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Delivery address must be at least 5 characters.",
        path: ["deliveryAddress"],
      });
    }
  });

export const listPrescriptionsQuerySchema = z.object({
  status: z.enum(PRESCRIPTION_STATUSES).optional(),
  fulfillmentType: z.enum(PRESCRIPTION_FULFILLMENT_TYPES).optional(),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const reviewPrescriptionSchema = z
  .object({
    status: z.enum(PRESCRIPTION_STATUSES),
    pharmacistNotes: optionalNullableText(500),
  })
  .strict();

export type CreatePrescriptionInput = z.infer<typeof createPrescriptionSchema>;
export type ListPrescriptionsQuery = z.infer<typeof listPrescriptionsQuerySchema>;
export type ReviewPrescriptionInput = z.infer<typeof reviewPrescriptionSchema>;
