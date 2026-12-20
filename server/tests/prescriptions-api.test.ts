import fs from "node:fs";
import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

Object.assign(process.env, {
  NODE_ENV: "test",
  PORT: "5099",
  MONGODB_URI: "mongodb://127.0.0.1:27017/kamal_medical_mern_test",
  CLIENT_ORIGIN: "http://localhost:5173",
  JWT_SECRET: "test-jwt-secret-must-be-at-least-32-chars-long",
  JWT_EXPIRES_IN: "2h",
  JWT_COOKIE_NAME: "kamal_auth_token",
  LOGIN_RATE_LIMIT_MAX: "50",
  TRUST_PROXY: "1",
});

const { createApp } = await import("../src/app.js");
const { connectDatabase, disconnectDatabase } = await import(
  "../src/config/database.js"
);
const { UserModel } = await import("../src/modules/auth/user.model.js");
const { CategoryModel } = await import(
  "../src/modules/categories/category.model.js"
);
const { InventoryTransactionModel } = await import(
  "../src/modules/inventory/inventory-transaction.model.js"
);
const { ProductBatchModel } = await import(
  "../src/modules/inventory/product-batch.model.js"
);
const { OrderModel } = await import("../src/modules/orders/order.model.js");
const { PrescriptionModel } = await import(
  "../src/modules/prescriptions/prescription.model.js"
);
const { getPrivatePrescriptionsRoot } = await import(
  "../src/modules/prescriptions/prescription.service.js"
);
const { ProductModel } = await import("../src/modules/products/product.model.js");

const VALID_PNG_BYTES = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
]);

describe("Doctor Prescription Upload & Order Integration", () => {
  const app = createApp();
  let adminCookie = "";
  let customer1Cookie = "";
  let customer2Cookie = "";
  let rxProductId = "";

  beforeAll(async () => {
    await connectDatabase();
    await mongoose.connection.dropDatabase();
  });

  beforeEach(async () => {
    await Promise.all([
      PrescriptionModel.deleteMany({}),
      OrderModel.deleteMany({}),
      InventoryTransactionModel.deleteMany({}),
      ProductBatchModel.deleteMany({}),
      ProductModel.deleteMany({}),
      CategoryModel.deleteMany({}),
      UserModel.deleteMany({}),
    ]);

    await request(app).post("/api/auth/register").send({
      name: "Rx Admin",
      email: "rx-admin@example.com",
      password: "AdminPassword123!",
    });
    await UserModel.updateOne(
      { email: "rx-admin@example.com" },
      { $set: { role: "ADMIN" } }
    );
    const adminLogin = await request(app).post("/api/auth/login").send({
      email: "rx-admin@example.com",
      password: "AdminPassword123!",
    });
    adminCookie = adminLogin.headers["set-cookie"]?.[0] ?? "";

    await request(app).post("/api/auth/register").send({
      name: "Rx Customer One",
      email: "rx-cust1@example.com",
      password: "CustomerPassword123!",
    });
    const cust1Login = await request(app).post("/api/auth/login").send({
      email: "rx-cust1@example.com",
      password: "CustomerPassword123!",
    });
    customer1Cookie = cust1Login.headers["set-cookie"]?.[0] ?? "";

    await request(app).post("/api/auth/register").send({
      name: "Rx Customer Two",
      email: "rx-cust2@example.com",
      password: "CustomerPassword123!",
    });
    const cust2Login = await request(app).post("/api/auth/login").send({
      email: "rx-cust2@example.com",
      password: "CustomerPassword123!",
    });
    customer2Cookie = cust2Login.headers["set-cookie"]?.[0] ?? "";

    const cat = await CategoryModel.create({
      name: "Antibiotics",
      slug: "antibiotics",
      isActive: true,
    });
    const prod = await ProductModel.create({
      sku: "RX-MED-1",
      name: "Augmentin 625",
      slug: "augmentin-625",
      brand: "GSK",
      categoryId: cat._id,
      description: "Prescription antibiotic",
      mrp: 200,
      price: 180,
      discountPercent: 10,
      gstPercent: 12,
      stock: 0,
      minStockAlert: 5,
      requiresPrescription: true,
      isActive: true,
      imageUrl: "/uploads/products/rx.png",
    });
    rxProductId = prod._id.toString();

    await request(app)
      .post("/api/admin/inventory/batches")
      .set("Cookie", adminCookie)
      .send({
        productId: rxProductId,
        batchNumber: "RX-B1",
        expiryDate: new Date(Date.now() + 90 * 86400 * 1000).toISOString(),
        quantityReceived: 20,
      });
  });

  afterAll(async () => {
    const root = getPrivatePrescriptionsRoot();
    if (fs.existsSync(root)) {
      fs.rmSync(root, { recursive: true, force: true });
    }
    await mongoose.connection.dropDatabase();
    await disconnectDatabase();
  });

  it("uploads a valid prescription, restricts private file access, and lets admin review and unlock Rx order fulfillment", async () => {
    // Reject unauthenticated & invalid SVG
    expect((await request(app).post("/api/prescriptions")).status).toBe(401);

    const badSvg = await request(app)
      .post("/api/prescriptions")
      .set("Cookie", customer1Cookie)
      .field("patientName", "Rx Customer One")
      .field("phone", "9876543210")
      .field("fulfillmentType", "DELIVERY")
      .attach("file", Buffer.from("<svg></svg>"), {
        filename: "bad.svg",
        contentType: "image/svg+xml",
      });
    expect(badSvg.status).toBe(400);

    // Valid PNG upload
    const uploadRes = await request(app)
      .post("/api/prescriptions")
      .set("Cookie", customer1Cookie)
      .field("patientName", "Rx Customer One")
      .field("phone", "9876543210")
      .field("fulfillmentType", "DELIVERY")
      .field("deliveryAddress", "12 MG Road")
      .field("deliveryWithin15Km", "true")
      .attach("file", VALID_PNG_BYTES, {
        filename: "rx.png",
        contentType: "image/png",
      });

    expect(uploadRes.status).toBe(201);
    const rxId = uploadRes.body.data.prescription.id as string;

    // Customer 2 cannot read Customer 1's prescription file
    expect(
      (
        await request(app)
          .get(`/api/prescriptions/${rxId}/file`)
          .set("Cookie", customer2Cookie)
      ).status
    ).toBe(403);

    // Owner and Admin can read the file
    expect(
      (
        await request(app)
          .get(`/api/prescriptions/${rxId}/file`)
          .set("Cookie", customer1Cookie)
      ).status
    ).toBe(200);
    expect(
      (
        await request(app)
          .get(`/api/prescriptions/${rxId}/file`)
          .set("Cookie", adminCookie)
      ).status
    ).toBe(200);

    // Order with Rx product fails without prescriptionId
    const missingRxOrder = await request(app)
      .post("/api/orders")
      .set("Cookie", customer1Cookie)
      .send({
        customerName: "Rx Customer One",
        customerPhone: "9876543210",
        customerEmail: "rx-cust1@example.com",
        address: "12 MG Road",
        city: "Lucknow",
        state: "UP",
        pincode: "226001",
        paymentMethod: "COD",
        deliveryWithin15Km: true,
        items: [{ productId: rxProductId, quantity: 2 }],
      });
    expect(missingRxOrder.status).toBe(400);

    // Order succeeds with prescriptionId
    const orderRes = await request(app)
      .post("/api/orders")
      .set("Cookie", customer1Cookie)
      .send({
        customerName: "Rx Customer One",
        customerPhone: "9876543210",
        customerEmail: "rx-cust1@example.com",
        address: "12 MG Road",
        city: "Lucknow",
        state: "UP",
        pincode: "226001",
        paymentMethod: "COD",
        deliveryWithin15Km: true,
        prescriptionId: rxId,
        items: [{ productId: rxProductId, quantity: 2 }],
      });
    expect(orderRes.status).toBe(201);
    const orderId = orderRes.body.data.order.id as string;
    expect(orderRes.body.data.order.prescriptionStatus).toBe(
      "PENDING_VERIFICATION"
    );

    // Admin sees it in /api/admin/prescriptions
    const adminList = await request(app)
      .get("/api/admin/prescriptions")
      .set("Cookie", adminCookie);
    expect(adminList.status).toBe(200);
    expect(adminList.body.data.total).toBe(1);

    // Confirm order -> PROCESSING blocked until prescription is APPROVED
    await request(app)
      .patch(`/api/admin/orders/${orderId}/status`)
      .set("Cookie", adminCookie)
      .send({ orderStatus: "CONFIRMED" });

    const blockedProc = await request(app)
      .patch(`/api/admin/orders/${orderId}/status`)
      .set("Cookie", adminCookie)
      .send({ orderStatus: "PROCESSING" });
    expect(blockedProc.status).toBe(400);

    // Admin approves prescription -> synced to Order -> PROCESSING succeeds
    const approveRes = await request(app)
      .patch(`/api/admin/prescriptions/${rxId}`)
      .set("Cookie", adminCookie)
      .send({ status: "APPROVED", pharmacistNotes: "Valid doctor signature" });
    expect(approveRes.status).toBe(200);

    const allowedProc = await request(app)
      .patch(`/api/admin/orders/${orderId}/status`)
      .set("Cookie", adminCookie)
      .send({ orderStatus: "PROCESSING" });
    expect(allowedProc.status).toBe(200);
    expect(allowedProc.body.data.order.prescriptionStatus).toBe("APPROVED");
  });
});
