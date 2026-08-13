import { afterEach, describe, expect, it, vi } from "vitest";
import { resetCheckoutScrollPosition } from "../client/src/lib/checkoutNavigation";

describe("checkout navigation", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("resets the browser viewport to the top on checkout entry", () => {
    const scrollTo = vi.fn();
    const documentMock = {
      documentElement: { scrollTop: 2400 },
      body: { scrollTop: 1800 },
    };
    vi.stubGlobal("window", { scrollTo });
    vi.stubGlobal("document", documentMock);

    resetCheckoutScrollPosition();

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: "auto" });
    expect(documentMock.documentElement.scrollTop).toBe(0);
    expect(documentMock.body.scrollTop).toBe(0);
  });

  it("is safe when rendered without a browser global", () => {
    resetCheckoutScrollPosition();
    expect(true).toBe(true);
  });
});
