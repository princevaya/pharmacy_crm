export const PRESCRIPTION_STATUSES = [
  "PENDING_VERIFICATION",
  "APPROVED",
  "REJECTED",
  "ADDITIONAL_INFO_REQUIRED",
] as const;

export type PrescriptionStatus = (typeof PRESCRIPTION_STATUSES)[number];

export const PRESCRIPTION_FULFILLMENT_TYPES = [
  "DELIVERY",
  "STORE_PICKUP",
] as const;

export type PrescriptionFulfillmentType =
  (typeof PRESCRIPTION_FULFILLMENT_TYPES)[number];

export interface PrescriptionDto {
  id: string;
  userId: string;
  orderId: string | null;
  patientName: string;
  phone: string;
  email: string | null;
  fulfillmentType: PrescriptionFulfillmentType;
  deliveryAddress: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  deliveryWithin15Km: boolean;
  customerNotes: string | null;
  pharmacistNotes: string | null;
  status: PrescriptionStatus;
  originalFileName: string;
  mimeType: string;
  fileSize: number;
  fileUrl: string;
  reviewedByName: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
