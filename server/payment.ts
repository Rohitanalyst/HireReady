import { createHmac, timingSafeEqual } from "node:crypto";

export function verifyRazorpaySignature(orderId: string, paymentId: string, signature: string, secret: string) {
  const expected = createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");
  return expected.length === signature.length && timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export function verifyRazorpayWebhookSignature(rawBody: Buffer, signature: string, secret: string) {
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  return expected.length === signature.length && timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export function isPaidOrderStatus(status: string) {
  return status === "paid";
}

export function isActiveDeliveryToken(orderStatus: string, expiresAt: Date | null | undefined, now = new Date()) {
  return isPaidOrderStatus(orderStatus) && Boolean(expiresAt && expiresAt.getTime() > now.getTime());
}

export function shouldCreateFulfillment(existingFulfillment: unknown) {
  return !existingFulfillment;
}

export function isDuplicatePaymentEventError(error: unknown, seen = new Set<unknown>()): boolean {
  if (typeof error !== "object" || error === null || seen.has(error)) return false;
  seen.add(error);
  const candidate = error as { code?: string; cause?: unknown; originalError?: unknown };
  if (candidate.code === "ER_DUP_ENTRY") return true;
  return isDuplicatePaymentEventError(candidate.cause, seen) || isDuplicatePaymentEventError(candidate.originalError, seen);
}
