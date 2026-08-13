import { storageGetSignedUrl } from "./server/storage.ts";

const key = process.env.HIREREADY_PRODUCT_STORAGE_KEY;
if (!key) throw new Error("HIREREADY_PRODUCT_STORAGE_KEY is missing from the server runtime");
if (key.startsWith("http") || key.startsWith("/manus-storage/")) throw new Error("HIREREADY_PRODUCT_STORAGE_KEY must be a private object key, not a URL");
const signedUrl = await storageGetSignedUrl(key);
if (!signedUrl || typeof signedUrl !== "string") throw new Error("Private product object did not resolve to a signed URL");
console.log(JSON.stringify({ productKeyDetected: true, privateObjectResolved: true, signedUrlGenerated: true, rawObjectPublicUrl: false }));
