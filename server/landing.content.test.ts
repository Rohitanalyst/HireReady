import { describe, expect, it } from "vitest";
import { CHECKOUT_CTA_LABEL, HIREREADY_PRODUCT_FACTS } from "../client/src/lib/landingContent";

describe("HireReady landing-page offer facts", () => {
  it("keeps every primary CTA on the approved ₹199 checkout label", () => {
    expect(CHECKOUT_CTA_LABEL).toBe("Get HireReady – ₹199 →");
  });

  it("uses verified kit contents and authentic preview asset locations", () => {
    expect(HIREREADY_PRODUCT_FACTS).toMatchObject({
      templateCount: 10,
      guidePageCount: 21,
      priceInr: 199,
    });
    expect(HIREREADY_PRODUCT_FACTS.includedComponents).toEqual([
      "10 ATS-friendly editable DOCX resume templates",
      "21-page ATS Resume Guide",
      "ATS Keyword Pack",
      "ATS pre-submit checklist",
      "Career-switcher and final-year student templates",
      "Bonus Toolkit",
    ]);
    expect(Object.values(HIREREADY_PRODUCT_FACTS.assets)).toEqual([
      "/manus-storage/hireready-guide-01_26a38053.png",
      "/manus-storage/hireready-keyword-pack-1_ddb9ff6b.png",
      "/manus-storage/hireready-template-1_35adf17e.png",
    ]);
  });
});
