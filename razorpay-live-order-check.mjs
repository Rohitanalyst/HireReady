import crypto from "node:crypto";
const keyId = process.env.RAZORPAY_KEY_ID ?? "";
const keySecret = process.env.RAZORPAY_KEY_SECRET ?? "";
if (!keyId || !keySecret) throw new Error("RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET is missing from the runtime");
const receipt = `hrcheck${Date.now()}${crypto.randomBytes(3).toString("hex")}`.slice(0, 40);
const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
const response = await fetch("https://api.razorpay.com/v1/orders", {
  method: "POST",
  headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
  body: JSON.stringify({ amount: 19900, currency: "INR", receipt, notes: { source: "hireready-live-order-check" } }),
});
const body = await response.text();
console.log(JSON.stringify({ httpStatus: response.status, liveKeyPrefix: keyId.slice(0, 8), orderCreationSucceeded: response.ok && body.includes('"amount":19900') && body.includes('"currency":"INR"') && body.includes('"id":"order_') }));
if (!response.ok) process.exitCode = 1;
