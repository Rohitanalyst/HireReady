import "dotenv/config";
import express from "express";
import { createHmac, timingSafeEqual } from "node:crypto";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerStorageProxy } from "./storageProxy";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { getOrderByRazorpayOrderId, markOrderFailed, markOrderPaid, recordPaymentEvent } from "../db";
import { serveStatic, setupVite } from "./vite";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  app.post("/api/razorpay/webhook", express.raw({ type: "application/json" }), async (req, res) => {
    const signature = req.header("x-razorpay-signature");
    const eventId = req.header("x-razorpay-event-id");
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!signature || !eventId || !secret || !Buffer.isBuffer(req.body)) { res.status(400).json({ error: "Invalid webhook request" }); return; }
    const expected = createHmac("sha256", secret).update(req.body).digest("hex");
    const valid = expected.length === signature.length && timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
    if (!valid) { res.status(401).json({ error: "Invalid webhook signature" }); return; }
    try {
      const payload = JSON.parse(req.body.toString("utf8")) as { event?: string; payload?: { payment?: { entity?: { order_id?: string; id?: string } } } };
      const payment = payload.payload?.payment?.entity;
      const order = payment?.order_id ? await getOrderByRazorpayOrderId(payment.order_id) : undefined;
      const firstSeen = await recordPaymentEvent({ eventId, eventType: payload.event ?? "unknown", orderPublicId: order?.publicId, signatureVerified: true, payload: req.body.toString("utf8") });
      if (firstSeen && payload.event === "payment.captured" && order?.publicId && payment?.id) await markOrderPaid(order.publicId, payment.id);
      if (firstSeen && payload.event === "payment.failed" && order?.publicId) await markOrderFailed(order.publicId, payment?.id);
      res.status(200).json({ received: true });
    } catch (error) { console.error("[Razorpay] Webhook processing failed", error); res.status(500).json({ error: "Webhook processing failed" }); }
  });
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  registerStorageProxy(app);
  registerOAuthRoutes(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
