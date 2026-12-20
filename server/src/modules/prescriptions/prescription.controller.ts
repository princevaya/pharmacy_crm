import type { Request, Response } from "express";
import { AppError } from "../../utils/appError.js";
import {
  createCustomerPrescription,
  getAuthorizedPrescriptionFile,
  listAdminPrescriptions,
  listCustomerPrescriptions,
  reviewAdminPrescription,
} from "./prescription.service.js";

export async function createPrescriptionHandler(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) {
    throw AppError.unauthorized("Authentication required.");
  }
  const prescription = await createCustomerPrescription(
    req.user,
    req.body,
    req.file
  );
  res.status(201).json({
    success: true,
    data: { prescription },
  });
}

export async function listMyPrescriptionsHandler(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) {
    throw AppError.unauthorized("Authentication required.");
  }
  const result = await listCustomerPrescriptions(req.user.id, req.query);
  res.status(200).json({
    success: true,
    data: result,
  });
}

export async function getPrescriptionFileHandler(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) {
    throw AppError.unauthorized("Authentication required.");
  }
  const file = await getAuthorizedPrescriptionFile(
    req.user,
    String(req.params.id)
  );
  res.setHeader("Content-Type", file.mimeType);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader(
    "Content-Disposition",
    `inline; filename="${file.originalFileName.replace(/"/g, "")}"`
  );
  res.sendFile(file.fullPath);
}

export async function listAdminPrescriptionsHandler(
  req: Request,
  res: Response
): Promise<void> {
  const result = await listAdminPrescriptions(req.query);
  res.status(200).json({
    success: true,
    data: result,
  });
}

export async function reviewAdminPrescriptionHandler(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.user) {
    throw AppError.unauthorized("Authentication required.");
  }
  const prescription = await reviewAdminPrescription(
    req.user,
    String(req.params.id),
    req.body
  );
  res.status(200).json({
    success: true,
    data: { prescription },
  });
}
