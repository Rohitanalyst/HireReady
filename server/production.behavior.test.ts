import { describe, expect, it } from "vitest";
import { isValidBuyerDetails } from "../shared/checkout";
import { HIREREADY_AMOUNT_PAISE, HIREREADY_CURRENCY } from "../shared/pricing";
import { isActiveDeliveryToken, isDuplicatePaymentEventError, isPaidOrderStatus, shouldCreateFulfillment } from "./payment";

describe("production checkout behavior", () => {
  it("keeps the product price fixed at ₹199 INR", () => {
    expect(HIREREADY_AMOUNT_PAISE).toBe(19900);
    expect(HIREREADY_CURRENCY).toBe("INR");
  });

  it("accepts valid buyer details and rejects invalid buyer details", () => {
    expect(isValidBuyerDetails({ name: "Rohit Kumar", email: "buyer@example.com", phone: "+919876543210" })).toBe(true);
    expect(isValidBuyerDetails({ name: "R", email: "not-an-email", phone: "123" })).toBe(false);
  });

  it("allows Purchase only for a paid server state", () => {
    expect(isPaidOrderStatus("paid")).toBe(true);
    expect(isPaidOrderStatus("payment_pending")).toBe(false);
    expect(isPaidOrderStatus("failed")).toBe(false);
  });

  it("accepts an unexpired delivery token only for paid orders", () => {
    const now = new Date("2026-08-11T00:00:00.000Z");
    expect(isActiveDeliveryToken("paid", new Date("2026-08-12T00:00:00.000Z"), now)).toBe(true);
    expect(isActiveDeliveryToken("paid", new Date("2026-08-10T00:00:00.000Z"), now)).toBe(false);
    expect(isActiveDeliveryToken("payment_pending", new Date("2026-08-12T00:00:00.000Z"), now)).toBe(false);
  });

  it("does not create a second fulfillment for an existing order fulfillment", () => {
    expect(shouldCreateFulfillment(undefined)).toBe(true);
    expect(shouldCreateFulfillment({ orderPublicId: "HR-EXISTING" })).toBe(false);
  });

  it("recognizes duplicate payment events for idempotent webhook handling", () => {
    expect(isDuplicatePaymentEventError({ code: "ER_DUP_ENTRY" })).toBe(true);
    expect(isDuplicatePaymentEventError({ code: "OTHER" })).toBe(false);
  });
});
