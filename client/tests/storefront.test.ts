import { AxiosError, type AxiosResponse } from "axios";
import { describe, expect, it } from "vitest";
import {
  formatDateIndia,
  formatDateTimeIndia,
  formatINR,
  getDiscountPercent,
} from "../src/lib/format";
import { extractApiErrorMessage } from "../src/services/api";

describe("Client Utilities & Error Handling", () => {
  it("formats INR amounts and computes MRP discount percentages accurately", () => {
    expect(formatINR(1250)).toContain("1,250");
    expect(formatINR(99.5)).toContain("99.50");
    expect(getDiscountPercent(200, 150)).toBe(25);
    expect(getDiscountPercent(100, 120)).toBe(0);
    expect(getDiscountPercent(0, 50)).toBe(0);
  });

  it("formats dates in Asia/Kolkata timezone and handles invalid dates safely", () => {
    const iso = "2026-12-20T18:45:00.000Z"; // 2026-12-21 00:15 IST
    expect(formatDateIndia(iso)).toContain("21");
    expect(formatDateTimeIndia(iso)).toContain("21");
    expect(formatDateIndia("not-a-date")).toBe("Invalid Date");
  });

  it("extracts structured API error messages from AxiosError and generic errors", () => {
    const axiosErr = new AxiosError(
      "Request failed",
      "ERR_BAD_REQUEST",
      undefined,
      undefined,
      {
        status: 400,
        statusText: "Bad Request",
        headers: {},
        config: {} as AxiosResponse["config"],
        data: {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Selling price cannot exceed MRP.",
          },
        },
      }
    );

    expect(extractApiErrorMessage(axiosErr)).toBe(
      "Selling price cannot exceed MRP."
    );
    expect(extractApiErrorMessage(new Error("Network offline"))).toBe(
      "Network offline"
    );
    expect(extractApiErrorMessage("unknown")).toBe(
      "An unexpected error occurred."
    );
  });
});
