import { Router } from "express";
import multer from "multer";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { authenticate, requireAdmin } from "../auth/auth.middleware.js";
import {
  createPrescriptionHandler,
  getPrescriptionFileHandler,
  listAdminPrescriptionsHandler,
  listMyPrescriptionsHandler,
  reviewAdminPrescriptionHandler,
} from "./prescription.controller.js";
import { MAX_PRESCRIPTION_UPLOAD_BYTES } from "./prescription.service.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_PRESCRIPTION_UPLOAD_BYTES,
    files: 1,
  },
});

const prescriptionRouter = Router();
prescriptionRouter.use(authenticate);
prescriptionRouter.post(
  "/",
  upload.single("file"),
  asyncHandler(createPrescriptionHandler)
);
prescriptionRouter.get("/", asyncHandler(listMyPrescriptionsHandler));
prescriptionRouter.get("/:id/file", asyncHandler(getPrescriptionFileHandler));

const adminPrescriptionRouter = Router();
adminPrescriptionRouter.use(authenticate, requireAdmin);
adminPrescriptionRouter.get("/", asyncHandler(listAdminPrescriptionsHandler));
adminPrescriptionRouter.patch(
  "/:id",
  asyncHandler(reviewAdminPrescriptionHandler)
);

export { adminPrescriptionRouter, prescriptionRouter };
