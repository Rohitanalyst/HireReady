import { and, desc, eq, gt } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { fulfillments, InsertUser, orders, paymentEvents, users } from "../drizzle/schema";
import { nanoid } from "nanoid";
import { ENV } from './_core/env';
import { isDuplicatePaymentEventError } from "./payment";
import { HIREREADY_AMOUNT_PAISE } from "@shared/pricing";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// TODO: add feature queries here as your schema grows.

export async function createOrder(input: { publicId: string; buyerName: string; buyerEmail: string; buyerPhone: string; razorpayOrderId?: string; attribution?: { utm_source?: string; utm_medium?: string; utm_campaign?: string; utm_content?: string; utm_term?: string } }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(orders).values({ publicId: input.publicId, buyerName: input.buyerName, buyerEmail: input.buyerEmail, buyerPhone: input.buyerPhone, utmSource: input.attribution?.utm_source, utmMedium: input.attribution?.utm_medium, utmCampaign: input.attribution?.utm_campaign, utmContent: input.attribution?.utm_content, utmTerm: input.attribution?.utm_term, amountPaise: HIREREADY_AMOUNT_PAISE, currency: "INR", status: input.razorpayOrderId ? "payment_pending" : "created", razorpayOrderId: input.razorpayOrderId });
  return getOrderByPublicId(input.publicId);
}

export async function getOrderByPublicId(publicId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(orders).where(eq(orders.publicId, publicId)).limit(1);
  return result[0];
}

export async function getOrderByRazorpayOrderId(razorpayOrderId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(orders).where(eq(orders.razorpayOrderId, razorpayOrderId)).limit(1);
  return result[0];
}

export async function markOrderFailed(publicId: string, paymentId?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(orders).set({ status: "failed", razorpayPaymentId: paymentId }).where(and(eq(orders.publicId, publicId), eq(orders.status, "payment_pending")));
  return getOrderByPublicId(publicId);
}

export async function markOrderPaid(publicId: string, paymentId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(orders).set({ status: "paid", razorpayPaymentId: paymentId, deliveryStatus: "ready" }).where(and(eq(orders.publicId, publicId), eq(orders.status, "payment_pending")));
  await createFulfillment(publicId);
  return getOrderByPublicId(publicId);
}

export async function recordPaymentEvent(input: { eventId: string; eventType: string; orderPublicId?: string; signatureVerified: boolean; payload: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  try {
    await db.insert(paymentEvents).values({ eventId: input.eventId, eventType: input.eventType, orderPublicId: input.orderPublicId, signatureVerified: input.signatureVerified ? 1 : 0, payload: input.payload });
    return true;
  } catch (error) {
    if (isDuplicatePaymentEventError(error)) return false;
    throw error;
  }
}

export async function listOrders() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orders).orderBy(desc(orders.createdAt));
}

export async function createFulfillment(publicId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const existing = await getFulfillment(publicId);
  if (existing) return existing;
  const productKey = process.env.HIREREADY_PRODUCT_STORAGE_KEY;
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await db.insert(fulfillments).values({ orderPublicId: publicId, downloadKey: productKey, deliveryToken: nanoid(32), expiresAt });
  return getFulfillment(publicId);
}

export async function getFulfillment(publicId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(fulfillments).where(eq(fulfillments.orderPublicId, publicId)).limit(1);
  return result[0];
}

export async function getActiveFulfillmentByToken(publicId: string, token: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(fulfillments).where(and(eq(fulfillments.orderPublicId, publicId), eq(fulfillments.deliveryToken, token), gt(fulfillments.expiresAt, new Date()))).limit(1);
  return result[0];
}
