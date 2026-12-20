import mongoose, { Schema, type Document, type Model } from "mongoose";
import {
  PRESCRIPTION_FULFILLMENT_TYPES,
  PRESCRIPTION_STATUSES,
  type PrescriptionDto,
  type PrescriptionFulfillmentType,
  type PrescriptionStatus,
} from "./prescription.types.js";

export interface PrescriptionDocument extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  orderId: mongoose.Types.ObjectId | null;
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
  fileName: string;
  originalFileName: string;
  mimeType: string;
  fileSize: number;
  reviewedByUserId: mongoose.Types.ObjectId | null;
  reviewedByName: string | null;
  reviewedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const prescriptionSchema = new Schema<PrescriptionDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      default: null,
    },
    patientName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      minlength: 8,
      maxlength: 20,
    },
    email: {
      type: String,
      default: null,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    fulfillmentType: {
      type: String,
      enum: PRESCRIPTION_FULFILLMENT_TYPES,
      default: "DELIVERY",
      required: true,
    },
    deliveryAddress: {
      type: String,
      default: null,
      trim: true,
      maxlength: 300,
    },
    city: {
      type: String,
      default: null,
      trim: true,
      maxlength: 100,
    },
    state: {
      type: String,
      default: null,
      trim: true,
      maxlength: 100,
    },
    pincode: {
      type: String,
      default: null,
      trim: true,
      maxlength: 12,
    },
    deliveryWithin15Km: {
      type: Boolean,
      default: true,
      required: true,
    },
    customerNotes: {
      type: String,
      default: null,
      trim: true,
      maxlength: 500,
    },
    pharmacistNotes: {
      type: String,
      default: null,
      trim: true,
      maxlength: 500,
    },
    status: {
      type: String,
      enum: PRESCRIPTION_STATUSES,
      default: "PENDING_VERIFICATION",
      required: true,
    },
    fileName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
    },
    originalFileName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },
    mimeType: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    fileSize: {
      type: Number,
      required: true,
      min: 1,
    },
    reviewedByUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedByName: {
      type: String,
      default: null,
      trim: true,
      maxlength: 120,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

prescriptionSchema.index({ userId: 1, createdAt: -1 });
prescriptionSchema.index({ status: 1, createdAt: -1 });
prescriptionSchema.index({ orderId: 1 });

export const PrescriptionModel: Model<PrescriptionDocument> =
  (mongoose.models.Prescription as Model<PrescriptionDocument> | undefined) ??
  mongoose.model<PrescriptionDocument>("Prescription", prescriptionSchema);

export function toPrescriptionDto(doc: PrescriptionDocument): PrescriptionDto {
  const id = doc._id.toString();
  return {
    id,
    userId: doc.userId.toString(),
    orderId: doc.orderId ? doc.orderId.toString() : null,
    patientName: doc.patientName,
    phone: doc.phone,
    email: doc.email ?? null,
    fulfillmentType: doc.fulfillmentType,
    deliveryAddress: doc.deliveryAddress ?? null,
    city: doc.city ?? null,
    state: doc.state ?? null,
    pincode: doc.pincode ?? null,
    deliveryWithin15Km: doc.deliveryWithin15Km,
    customerNotes: doc.customerNotes ?? null,
    pharmacistNotes: doc.pharmacistNotes ?? null,
    status: doc.status,
    originalFileName: doc.originalFileName,
    mimeType: doc.mimeType,
    fileSize: doc.fileSize,
    fileUrl: `/api/prescriptions/${id}/file`,
    reviewedByName: doc.reviewedByName ?? null,
    reviewedAt: doc.reviewedAt ? doc.reviewedAt.toISOString() : null,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}
