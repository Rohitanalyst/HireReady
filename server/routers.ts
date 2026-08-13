import { nanoid } from "nanoid";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import { createOrder, getActiveFulfillmentByToken, getFulfillment, getOrderByPublicId, markOrderPaid, listOrders } from "./db";
import { storageGetSignedUrl } from "./storage";
import { systemRouter } from "./_core/systemRouter";
import { verifyRazorpaySignature } from "./payment";
import { HIREREADY_AMOUNT_PAISE, HIREREADY_CURRENCY } from "@shared/pricing";

const RAZORPAY_API = "https://api.razorpay.com/v1";
const amountPaise = HIREREADY_AMOUNT_PAISE;

function razorpayAuth() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) throw new Error("Razorpay credentials are not configured");
  return `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;
}

async function createRazorpayOrder(receipt: string) {
  const response = await fetch(`${RAZORPAY_API}/orders`, { method: "POST", headers: { Authorization: razorpayAuth(), "Content-Type": "application/json" }, body: JSON.stringify({ amount: amountPaise, currency: HIREREADY_CURRENCY, receipt, payment_capture: 1 }) });
  if (!response.ok) throw new Error(`Razorpay order creation failed: ${response.status}`);
  return response.json() as Promise<{ id: string; amount: number; currency: string }>;
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => { const cookieOptions = getSessionCookieOptions(ctx.req); ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 }); return { success: true } as const; }),
  }),
  checkout: router({
    createOrder: publicProcedure.input(z.object({ buyerName: z.string().trim().min(2).max(160), buyerEmail: z.string().email().max(320), buyerPhone: z.string().regex(/^[0-9+()\-\s]{10,20}$/), attribution: z.object({ utm_source: z.string().max(255).optional(), utm_medium: z.string().max(255).optional(), utm_campaign: z.string().max(255).optional(), utm_content: z.string().max(255).optional(), utm_term: z.string().max(255).optional() }).optional() })).mutation(async ({ input }) => {
      const publicId = `HR-${nanoid(12).toUpperCase()}`;
      const razorpayOrder = await createRazorpayOrder(publicId);
      const order = await createOrder({ publicId, buyerName: input.buyerName, buyerEmail: input.buyerEmail, buyerPhone: input.buyerPhone, razorpayOrderId: razorpayOrder.id, attribution: input.attribution });
      return { publicId, razorpayOrderId: razorpayOrder.id, amount: razorpayOrder.amount, currency: razorpayOrder.currency, keyId: process.env.RAZORPAY_KEY_ID, order };
    }),
    status: publicProcedure.input(z.object({ publicId: z.string().min(5) })).query(async ({ input }) => {
      const order = await getOrderByPublicId(input.publicId);
      if (order?.status !== "paid") return null;
      const fulfillment = await getFulfillment(order.publicId);
      return fulfillment ? { publicId: order.publicId, buyerEmail: order.buyerEmail, status: order.status, deliveryStatus: order.deliveryStatus, deliveryToken: fulfillment.deliveryToken } : null;
    }),
    download: publicProcedure.input(z.object({ publicId: z.string().min(5), token: z.string().min(20) })).query(async ({ input }) => {
      const order = await getOrderByPublicId(input.publicId);
      if (!order || order.status !== "paid") return null;
      const fulfillment = await getActiveFulfillmentByToken(input.publicId, input.token);
      if (!fulfillment?.downloadKey) return null;
      const signedUrl = await storageGetSignedUrl(fulfillment.downloadKey);
      return { downloadUrl: signedUrl, expiresAt: fulfillment.expiresAt };
    }),
    verifyPayment: publicProcedure.input(z.object({ publicId: z.string().min(5), razorpayOrderId: z.string().min(5), razorpayPaymentId: z.string().min(5), razorpaySignature: z.string().min(10) })).mutation(async ({ input }) => {
      const order = await getOrderByPublicId(input.publicId);
      if (!order || order.razorpayOrderId !== input.razorpayOrderId) throw new Error("Order mismatch");
      const secret = process.env.RAZORPAY_KEY_SECRET;
      if (!secret) throw new Error("Razorpay credentials are not configured");
      if (!verifyRazorpaySignature(input.razorpayOrderId, input.razorpayPaymentId, input.razorpaySignature, secret)) throw new Error("Payment signature verification failed");
      const paidOrder = await markOrderPaid(input.publicId, input.razorpayPaymentId);
      return { success: true, publicId: input.publicId, order: paidOrder } as const;
    }),
  }),
  admin: router({
    orders: adminProcedure.query(async () => listOrders()),
  }),
});

export type AppRouter = typeof appRouter;
