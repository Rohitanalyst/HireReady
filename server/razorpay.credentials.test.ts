import { describe, expect, it } from "vitest";

describe("Razorpay credentials", () => {
  it("authenticates against the Razorpay orders endpoint", async () => {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    expect(keyId, "RAZORPAY_KEY_ID is required").toBeTruthy();
    expect(keySecret, "RAZORPAY_KEY_SECRET is required").toBeTruthy();

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const response = await fetch("https://api.razorpay.com/v1/orders?count=1", {
      headers: { Authorization: `Basic ${auth}` },
    });

    expect(response.status, await response.text()).toBe(200);
  }, 15_000);
});
