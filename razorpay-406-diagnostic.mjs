import crypto from "node:crypto";
const keyId = process.env.RAZORPAY_KEY_ID ?? "";
const keySecret = process.env.RAZORPAY_KEY_SECRET ?? "";
if (!keyId || !keySecret) throw new Error("Razorpay credentials are unavailable to this runtime");
const endpoint = "https://api.razorpay.com/v1/orders";
const payload = { amount: 19900, currency: "INR", receipt: `hrdiag${Date.now()}${crypto.randomBytes(3).toString("hex")}`.slice(0, 40), notes: { source: "hireready-406-diagnostic" } };
const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
const response = await fetch(endpoint, {
  method: "POST",
  headers: {
    Authorization: `Basic ${auth}`,
    Accept: "application/json",
    "Content-Type": "application/json",
    "User-Agent": "HireReady-Razorpay-Diagnostic/1.0",
  },
  body: JSON.stringify(payload),
});
const body = await response.text();
const headers = {};
for (const name of ["content-type", "server", "via", "x-cache", "x-request-id", "cf-ray", "allow", "location", "date"]) headers[name] = response.headers.get(name);
let parsed = null;
try { parsed = JSON.parse(body); } catch {}
const sanitizedBody = parsed ? { ...parsed } : body.slice(0, 1000);
if (sanitizedBody?.error?.metadata) delete sanitizedBody.error.metadata;
console.log(JSON.stringify({ endpoint, method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: "Basic <redacted>", "User-Agent": "HireReady-Razorpay-Diagnostic/1.0" }, payload: { ...payload }, response: { status: response.status, headers, body: sanitizedBody }, keyMode: keyId.startsWith("rzp_live_") ? "live" : keyId.startsWith("rzp_test_") ? "test" : "unknown", keyPrefix: keyId.slice(0, 8) }, null, 2));
