import { storageGetSignedUrl } from "./server/storage.ts";
import { HIREREADY_AMOUNT_PAISE, HIREREADY_CURRENCY } from "./shared/pricing.ts";
import { verifyRazorpaySignature, isPaidOrderStatus, isActiveDeliveryToken } from "./server/payment.ts";

const required = [
  "RAZORPAY_KEY_ID",
  "RAZORPAY_KEY_SECRET",
  "RAZORPAY_WEBHOOK_SECRET",
  "HIREREADY_PRODUCT_STORAGE_KEY",
  "VITE_META_PIXEL_ID",
];
for (const key of required) {
  if (!process.env[key]) throw new Error(`${key} is missing from the runtime`);
}
if (!process.env.RAZORPAY_KEY_ID.startsWith("rzp_live_")) throw new Error("RAZORPAY_KEY_ID is not Live mode");
if (process.env.VITE_META_PIXEL_ID !== "1732202771249042") throw new Error("VITE_META_PIXEL_ID mismatch");
if (HIREREADY_AMOUNT_PAISE !== 19900 || HIREREADY_CURRENCY !== "INR") throw new Error("Fixed price contract mismatch");
if (!process.env.HIREREADY_PRODUCT_STORAGE_KEY || process.env.HIREREADY_PRODUCT_STORAGE_KEY.startsWith("http")) throw new Error("Product key is missing or is a public URL");
const signedUrl = await storageGetSignedUrl(process.env.HIREREADY_PRODUCT_STORAGE_KEY);
if (!signedUrl || typeof signedUrl !== "string") throw new Error("Private product object did not resolve to a signed URL");
const signature = "invalid";
if (verifyRazorpaySignature("order_test", "pay_test", signature, process.env.RAZORPAY_KEY_SECRET)) throw new Error("Invalid checkout signature accepted");
if (isPaidOrderStatus("failed")) throw new Error("Failed status accepted as paid");
if (isActiveDeliveryToken("paid", new Date(Date.now() - 1000))) throw new Error("Expired fulfillment accepted as active");
console.log(JSON.stringify({
  razorpayMode: "live",
  productKeyDetected: true,
  productObjectResolved: true,
  fixedAmountPaise: HIREREADY_AMOUNT_PAISE,
  currency: HIREREADY_CURRENCY,
  invalidSignatureRejected: true,
  paymentGuardsPassed: true,
}));
