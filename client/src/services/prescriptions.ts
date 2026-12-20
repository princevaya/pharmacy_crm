import type {
  Prescription,
  PrescriptionFulfillmentType,
  PrescriptionListResponse,
  PrescriptionStatus,
} from "../types/prescription";
import { api } from "./api";

interface ApiSuccess<T> {
  success: true;
  data: T;
}

export async function uploadPrescription(payload: {
  file: File;
  patientName: string;
  phone: string;
  email?: string | null;
  fulfillmentType: PrescriptionFulfillmentType;
  deliveryAddress?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  deliveryWithin15Km?: boolean;
  customerNotes?: string | null;
}): Promise<Prescription> {
  const form = new FormData();
  form.append("file", payload.file);
  form.append("patientName", payload.patientName);
  form.append("phone", payload.phone);
  if (payload.email) form.append("email", payload.email);
  form.append("fulfillmentType", payload.fulfillmentType);
  if (payload.deliveryAddress) form.append("deliveryAddress", payload.deliveryAddress);
  if (payload.city) form.append("city", payload.city);
  if (payload.state) form.append("state", payload.state);
  if (payload.pincode) form.append("pincode", payload.pincode);
  form.append("deliveryWithin15Km", String(payload.deliveryWithin15Km ?? true));
  if (payload.customerNotes) form.append("customerNotes", payload.customerNotes);

  const res = await api.post<ApiSuccess<{ prescription: Prescription }>>(
    "/prescriptions",
    form
  );
  return res.data.data.prescription;
}

export async function fetchMyPrescriptions(
  params: { status?: PrescriptionStatus; page?: number; limit?: number } = {}
): Promise<PrescriptionListResponse> {
  const res = await api.get<ApiSuccess<PrescriptionListResponse>>(
    "/prescriptions",
    { params }
  );
  return res.data.data;
}

export async function fetchAdminPrescriptions(
  params: {
    status?: PrescriptionStatus;
    fulfillmentType?: PrescriptionFulfillmentType;
    search?: string;
    page?: number;
    limit?: number;
  } = {}
): Promise<PrescriptionListResponse> {
  const res = await api.get<ApiSuccess<PrescriptionListResponse>>(
    "/admin/prescriptions",
    { params }
  );
  return res.data.data;
}

export async function reviewAdminPrescription(
  id: string,
  payload: { status: PrescriptionStatus; pharmacistNotes?: string | null }
): Promise<Prescription> {
  const res = await api.patch<ApiSuccess<{ prescription: Prescription }>>(
    `/admin/prescriptions/${id}`,
    payload
  );
  return res.data.data.prescription;
}
