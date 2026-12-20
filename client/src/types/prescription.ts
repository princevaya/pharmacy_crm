export type PrescriptionStatus =
  | "PENDING_VERIFICATION"
  | "APPROVED"
  | "REJECTED"
  | "ADDITIONAL_INFO_REQUIRED";

export type PrescriptionFulfillmentType = "DELIVERY" | "STORE_PICKUP";

export interface Prescription {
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

export interface PrescriptionListResponse {
  prescriptions: Prescription[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
