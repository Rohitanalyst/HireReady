import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  publicId: varchar("publicId", { length: 40 }).notNull().unique(),
  buyerName: varchar("buyerName", { length: 160 }).notNull(),
  buyerEmail: varchar("buyerEmail", { length: 320 }).notNull(),
  buyerPhone: varchar("buyerPhone", { length: 32 }).notNull(),
  utmSource: varchar("utmSource", { length: 255 }),
  utmMedium: varchar("utmMedium", { length: 255 }),
  utmCampaign: varchar("utmCampaign", { length: 255 }),
  utmContent: varchar("utmContent", { length: 255 }),
  utmTerm: varchar("utmTerm", { length: 255 }),
  amountPaise: int("amountPaise").notNull().default(19900),
  currency: varchar("currency", { length: 3 }).notNull().default("INR"),
  status: mysqlEnum("status", ["created", "payment_pending", "paid", "failed", "refunded"]).notNull().default("created"),
  razorpayOrderId: varchar("razorpayOrderId", { length: 80 }),
  razorpayPaymentId: varchar("razorpayPaymentId", { length: 80 }),
  deliveryStatus: mysqlEnum("deliveryStatus", ["pending", "ready", "delivered", "blocked"]).notNull().default("pending"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const paymentEvents = mysqlTable("paymentEvents", {
  id: int("id").autoincrement().primaryKey(),
  eventId: varchar("eventId", { length: 120 }).notNull().unique(),
  eventType: varchar("eventType", { length: 120 }).notNull(),
  orderPublicId: varchar("orderPublicId", { length: 40 }),
  signatureVerified: int("signatureVerified").notNull().default(0),
  payload: text("payload"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const fulfillments = mysqlTable("fulfillments", {
  id: int("id").autoincrement().primaryKey(),
  orderPublicId: varchar("orderPublicId", { length: 40 }).notNull().unique(),
  downloadKey: varchar("downloadKey", { length: 512 }),
  deliveryToken: varchar("deliveryToken", { length: 128 }),
  expiresAt: timestamp("expiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Order = typeof orders.$inferSelect;
export type PaymentEvent = typeof paymentEvents.$inferSelect;
export type Fulfillment = typeof fulfillments.$inferSelect;
