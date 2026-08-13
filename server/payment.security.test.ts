import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import { isDuplicatePaymentEventError, verifyRazorpaySignature, verifyRazorpayWebhookSignature } from "./payment";
import { isValidBuyerDetails } from "../shared/checkout";
import type { TrpcContext } from "./_core/context";

describe("payment security", () => {
  it("accepts an authentic payment signature and rejects tampering", () => {
    const secret = "test-secret";
    const orderId = "order_123";
    const paymentId = "pay_123";
    const signature = createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");
    expect(verifyRazorpaySignature(orderId, paymentId, signature, secret)).toBe(true);
    expect(verifyRazorpaySignature(orderId, "pay_tampered", signature, secret)).toBe(false);
  });

  it("validates the raw webhook body signature", () => {
    const secret = "webhook-secret";
    const body = Buffer.from('{"event":"payment.captured"}');
    const signature = createHmac("sha256", secret).update(body).digest("hex");
    expect(verifyRazorpayWebhookSignature(body, signature, secret)).toBe(true);
    expect(verifyRazorpayWebhookSignature(Buffer.from('{"event":"payment.failed"}'), signature, secret)).toBe(false);
  });

  it("validates checkout buyer details", () => {
    expect(isValidBuyerDetails({ name: "Rohit Kumar", email: "rohit@example.com", phone: "9876543210" })).toBe(true);
    expect(isValidBuyerDetails({ name: "", email: "bad", phone: "123" })).toBe(false);
  });

  it("treats duplicate webhook event inserts as already processed", () => {
    expect(isDuplicatePaymentEventError({ code: "ER_DUP_ENTRY" })).toBe(true);
    expect(isDuplicatePaymentEventError({ code: "ER_LOCK_DEADLOCK" })).toBe(false);
  });

  it("denies admin order access without an authenticated admin", async () => {
    const ctx: TrpcContext = { user: null, req: { protocol: "https", headers: {} } as TrpcContext["req"], res: {} as TrpcContext["res"] };
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admin.orders()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});
