declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: (...args: unknown[]) => void;
  }
}

let initialized = false;

export function initMetaPixel(pixelId: string | undefined) {
  if (initialized || !pixelId || typeof document === "undefined") return;
  initialized = true;

  const existing = document.querySelector<HTMLScriptElement>('script[data-meta-pixel="true"]');
  if (!existing) {
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    script.dataset.metaPixel = "true";
    document.head.appendChild(script);
  }

  const fbq = (...args: unknown[]) => {
    if (typeof window.fbq === "function") window.fbq(...args);
  };

  if (!window.fbq) {
    const stub = (...args: unknown[]) => {
      const target = stub as typeof stub & { callMethod?: (...callArgs: unknown[]) => void; queue?: unknown[][] };
      if (target.callMethod) target.callMethod(...args);
      else target.queue?.push(args);
    };
    (stub as typeof stub & { queue?: unknown[][]; loaded?: boolean; version?: string }).queue = [];
    (stub as typeof stub & { loaded?: boolean }).loaded = true;
    (stub as typeof stub & { version?: string }).version = "2.0";
    window.fbq = stub;
    window._fbq = stub;
  }

  window.fbq("init", pixelId);
  fbq("track", "PageView");
}

export function trackMetaEvent(event: "ViewContent" | "InitiateCheckout" | "Purchase", params?: Record<string, unknown>) {
  if (typeof window !== "undefined" && typeof window.fbq === "function") {
    window.fbq("track", event, params ?? {});
  }
}

export function readAttribution() {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
  const current = Object.fromEntries(keys.flatMap(key => {
    const value = params.get(key);
    return value ? [[key, value]] : [];
  }));
  try {
    const saved = JSON.parse(sessionStorage.getItem("hireready_attribution") ?? "{}");
    const merged = { ...saved, ...current };
    if (Object.keys(merged).length) sessionStorage.setItem("hireready_attribution", JSON.stringify(merged));
    return merged;
  } catch {
    return current;
  }
}
