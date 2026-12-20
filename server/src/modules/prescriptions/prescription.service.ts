import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { AppError } from "../../utils/appError.js";
import { escapeRegex } from "../../utils/slug.js";
import type { PublicUser } from "../auth/auth.types.js";
import { OrderModel } from "../orders/order.model.js";
import { detectImageSignature } from "../uploads/upload.utils.js";
import {
  PrescriptionModel,
  toPrescriptionDto,
} from "./prescription.model.js";
import {
  createPrescriptionSchema,
  listPrescriptionsQuerySchema,
  reviewPrescriptionSchema,
} from "./prescription.schema.js";
import type { PrescriptionDto } from "./prescription.types.js";

export const MAX_PRESCRIPTION_UPLOAD_BYTES = 8 * 1024 * 1024;

export function getPrivatePrescriptionsRoot(): string {
  return path.resolve(process.cwd(), "storage", "prescriptions");
}

function detectPrescriptionFileType(
  buffer: Buffer
): { mime: string; ext: string } | null {
  const imageMatch = detectImageSignature(buffer);
  if (imageMatch) return imageMatch;

  if (buffer.length >= 5 && buffer.subarray(0, 5).toString("ascii") === "%PDF-") {
    return { mime: "application/pdf", ext: ".pdf" };
  }

  return null;
}

export async function createCustomerPrescription(
  user: PublicUser,
  rawBody: unknown,
  file?: Express.Multer.File
): Promise<PrescriptionDto> {
  if (!file || !file.buffer || file.buffer.length === 0) {
    throw AppError.badRequest(
      "Please attach a valid photo (JPG, PNG, WEBP) or PDF of the doctor's prescription."
    );
  }
  if (file.buffer.length > MAX_PRESCRIPTION_UPLOAD_BYTES) {
    throw AppError.badRequest("Prescription file must be 8 MB or smaller.");
  }

  const detected = detectPrescriptionFileType(file.buffer);
  if (!detected) {
    throw AppError.badRequest(
      "Invalid prescription file. Only JPEG, PNG, WEBP, and PDF files are allowed."
    );
  }

  const input = createPrescriptionSchema.parse(rawBody);
  const userObjectId = new mongoose.Types.ObjectId(user.id);

  const root = getPrivatePrescriptionsRoot();
  fs.mkdirSync(root, { recursive: true });
  const fileName = `rx-${crypto.randomUUID()}${detected.ext}`;
  const fullPath = path.resolve(root, fileName);
  if (!fullPath.startsWith(root + path.sep)) {
    throw AppError.badRequest("Invalid prescription storage path.");
  }

  fs.writeFileSync(fullPath, file.buffer);

  try {
    const created = await PrescriptionModel.create({
      userId: userObjectId,
      orderId: input.orderId ? new mongoose.Types.ObjectId(input.orderId) : null,
      patientName: input.patientName,
      phone: input.phone,
      email: input.email ?? user.email,
      fulfillmentType: input.fulfillmentType,
      deliveryAddress:
        input.fulfillmentType === "DELIVERY" ? input.deliveryAddress ?? null : null,
      city: input.fulfillmentType === "DELIVERY" ? input.city ?? null : null,
      state: input.fulfillmentType === "DELIVERY" ? input.state ?? null : null,
      pincode:
        input.fulfillmentType === "DELIVERY" ? input.pincode ?? null : null,
      deliveryWithin15Km:
        input.fulfillmentType === "DELIVERY" ? input.deliveryWithin15Km : false,
      customerNotes: input.customerNotes ?? null,
      status: "PENDING_VERIFICATION",
      fileName,
      originalFileName: (file.originalname || fileName).slice(0, 255),
      mimeType: detected.mime,
      fileSize: file.buffer.length,
    });

    return toPrescriptionDto(created);
  } catch (err) {
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
    throw err;
  }
}

export async function listCustomerPrescriptions(
  userId: string,
  rawQuery: unknown
): Promise<{
  prescriptions: PrescriptionDto[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  const query = listPrescriptionsQuerySchema.parse(rawQuery);
  const filter: Record<string, unknown> = {
    userId: new mongoose.Types.ObjectId(userId),
  };
  if (query.status) filter.status = query.status;

  const skip = (query.page - 1) * query.limit;
  const [total, docs] = await Promise.all([
    PrescriptionModel.countDocuments(filter),
    PrescriptionModel.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit),
  ]);

  return {
    prescriptions: docs.map(toPrescriptionDto),
    total,
    page: query.page,
    limit: query.limit,
    totalPages: total === 0 ? 0 : Math.ceil(total / query.limit),
  };
}

export async function listAdminPrescriptions(rawQuery: unknown): Promise<{
  prescriptions: PrescriptionDto[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  const query = listPrescriptionsQuerySchema.parse(rawQuery);
  const filter: Record<string, unknown> = {};
  if (query.status) filter.status = query.status;
  if (query.fulfillmentType) filter.fulfillmentType = query.fulfillmentType;
  if (query.search) {
    const pattern = escapeRegex(query.search);
    filter.$or = [
      { patientName: { $regex: pattern, $options: "i" } },
      { phone: { $regex: pattern, $options: "i" } },
      { email: { $regex: pattern, $options: "i" } },
    ];
  }

  const skip = (query.page - 1) * query.limit;
  const [total, docs] = await Promise.all([
    PrescriptionModel.countDocuments(filter),
    PrescriptionModel.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit),
  ]);

  return {
    prescriptions: docs.map(toPrescriptionDto),
    total,
    page: query.page,
    limit: query.limit,
    totalPages: total === 0 ? 0 : Math.ceil(total / query.limit),
  };
}

export async function reviewAdminPrescription(
  adminUser: PublicUser,
  prescriptionId: string,
  rawBody: unknown
): Promise<PrescriptionDto> {
  if (!mongoose.isValidObjectId(prescriptionId)) {
    throw AppError.badRequest("Invalid prescription ID.");
  }
  const input = reviewPrescriptionSchema.parse(rawBody);
  const now = new Date();

  const updated = await PrescriptionModel.findByIdAndUpdate(
    prescriptionId,
    {
      $set: {
        status: input.status,
        pharmacistNotes: input.pharmacistNotes ?? null,
        reviewedByUserId: new mongoose.Types.ObjectId(adminUser.id),
        reviewedByName: adminUser.name,
        reviewedAt: now,
      },
    },
    { new: true }
  );

  if (!updated) {
    throw AppError.notFound("Prescription not found.");
  }

  if (updated.orderId) {
    await OrderModel.updateOne(
      { _id: updated.orderId },
      { $set: { prescriptionStatus: updated.status } }
    );
  }

  return toPrescriptionDto(updated);
}

export async function getAuthorizedPrescriptionFile(
  user: PublicUser,
  prescriptionId: string
): Promise<{ fullPath: string; mimeType: string; originalFileName: string }> {
  if (!mongoose.isValidObjectId(prescriptionId)) {
    throw AppError.badRequest("Invalid prescription ID.");
  }
  const doc = await PrescriptionModel.findById(prescriptionId).lean();
  if (!doc) {
    throw AppError.notFound("Prescription not found.");
  }

  if (user.role !== "ADMIN" && doc.userId.toString() !== user.id) {
    throw AppError.forbidden(
      "You do not have permission to access this prescription."
    );
  }

  const root = getPrivatePrescriptionsRoot();
  const fullPath = path.resolve(root, doc.fileName);
  if (!fullPath.startsWith(root + path.sep) || !fs.existsSync(fullPath)) {
    throw AppError.notFound("Prescription file not found on disk.");
  }

  return {
    fullPath,
    mimeType: doc.mimeType,
    originalFileName: doc.originalFileName,
  };
}
