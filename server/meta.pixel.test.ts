import { describe, expect, it } from "vitest";

describe("Meta Pixel configuration", () => {
  it("uses the configured pixel ID in Meta's tracking endpoint", async () => {
    const pixelId = process.env.VITE_META_PIXEL_ID;
    expect(pixelId).toBeTruthy();
    expect(pixelId).toMatch(/^\d+$/);

    const response = await fetch(
      `https://www.facebook.com/tr?id=${encodeURIComponent(pixelId!)}&ev=PageView&noscript=1`,
      { redirect: "manual" },
    );

    expect([200, 301, 302, 303, 307, 308]).toContain(response.status);
  }, 15000);
});
