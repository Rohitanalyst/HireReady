import { describe, expect, it } from "vitest";
import { isDuplicatePaymentEventError } from "./payment";

describe("payment event idempotency errors", () => {
  it("recognizes a direct MySQL duplicate-entry error", () => {
    expect(isDuplicatePaymentEventError({ code: "ER_DUP_ENTRY" })).toBe(true);
  });

  it("recognizes ER_DUP_ENTRY nested under a Drizzle query error cause", () => {
    expect(isDuplicatePaymentEventError({ cause: { code: "ER_DUP_ENTRY" } })).toBe(true);
  });

  it("does not classify unrelated database errors as duplicates", () => {
    expect(isDuplicatePaymentEventError({ cause: { code: "ER_NO_SUCH_TABLE" } })).toBe(false);
    expect(isDuplicatePaymentEventError(new Error("connection failed"))).toBe(false);
  });
});
