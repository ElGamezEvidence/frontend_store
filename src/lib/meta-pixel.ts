export const META_PIXEL_ID =
  process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() || "1044871011988200";

export const META_CURRENCY = "MAD";

export type MetaContentItem = {
  id: string;
  quantity: number;
  item_price?: number;
};

export type MetaEventParams = {
  content_ids?: string[];
  content_type?: "product" | "product_group";
  content_name?: string;
  contents?: MetaContentItem[];
  value?: number;
  currency?: string;
  num_items?: number;
  order_id?: string;
};

type FbqFunction = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[];
  loaded?: boolean;
  version?: string;
  push?: FbqFunction;
};

declare global {
  interface Window {
    fbq?: FbqFunction;
    _fbq?: FbqFunction;
    __SOUKLY_META_PIXEL_INIT__?: boolean;
    __SOUKLY_META_BOOTSTRAP_PAGEVIEW__?: boolean;
  }
}

/** No cookie-consent banner exists today — marketing tags are allowed. */
export function hasMarketingConsent(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const stored = window.localStorage.getItem("soukly_cookie_consent");
    if (stored === "denied") return false;
    if (stored === "accepted" || stored === "marketing") return true;
  } catch {
    /* ignore storage errors */
  }
  return true;
}

export function isMetaPixelReady(): boolean {
  return typeof window !== "undefined" && typeof window.fbq === "function";
}

/**
 * Inject Meta Pixel stub + fbevents.js without relying on next/script.
 * next/script afterInteractive was observed not injecting on Cloudflare Workers.
 */
export function ensureMetaPixelInitialized() {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (!META_PIXEL_ID || !hasMarketingConsent()) return;

  if (typeof window.fbq !== "function") {
    const stub = function (...args: unknown[]) {
      const self = stub as FbqFunction;
      if (self.callMethod) {
        self.callMethod(...args);
      } else {
        self.queue = self.queue || [];
        self.queue.push(args);
      }
    } as FbqFunction;
    stub.push = stub;
    stub.loaded = true;
    stub.version = "2.0";
    stub.queue = [];
    window.fbq = stub;
    window._fbq = stub;
  }

  const hasFbevents = [...document.getElementsByTagName("script")].some((s) =>
    (s.src || "").includes("connect.facebook.net/en_US/fbevents.js"),
  );
  if (!hasFbevents) {
    const script = document.createElement("script");
    script.id = "meta-pixel-fbevents";
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    const first = document.getElementsByTagName("script")[0];
    if (first?.parentNode) {
      first.parentNode.insertBefore(script, first);
    } else {
      document.head.appendChild(script);
    }
  }

  if (!window.__SOUKLY_META_PIXEL_INIT__) {
    window.__SOUKLY_META_PIXEL_INIT__ = true;
    window.fbq!("init", META_PIXEL_ID);
  }
}

function fireWhenReady(run: () => void) {
  if (typeof window === "undefined") return;
  ensureMetaPixelInitialized();
  if (isMetaPixelReady()) {
    run();
    return;
  }
  let attempts = 0;
  const timer = window.setInterval(() => {
    attempts += 1;
    ensureMetaPixelInitialized();
    if (isMetaPixelReady()) {
      window.clearInterval(timer);
      run();
      return;
    }
    if (attempts >= 40) window.clearInterval(timer);
  }, 50);
}

export function trackMetaEvent(
  event: string,
  params?: MetaEventParams,
  options?: { eventID?: string },
) {
  if (!hasMarketingConsent()) return;
  fireWhenReady(() => {
    if (options?.eventID) {
      window.fbq!("track", event, params ?? {}, { eventID: options.eventID });
      return;
    }
    window.fbq!("track", event, params ?? {});
  });
}

export function trackPageView() {
  trackMetaEvent("PageView");
}

export function trackViewContent(params: MetaEventParams) {
  trackMetaEvent("ViewContent", {
    content_type: "product",
    currency: META_CURRENCY,
    ...params,
  });
}

export function trackAddToCart(params: MetaEventParams) {
  trackMetaEvent("AddToCart", {
    content_type: "product",
    currency: META_CURRENCY,
    ...params,
  });
}

export function trackInitiateCheckout(params: MetaEventParams) {
  trackMetaEvent("InitiateCheckout", {
    content_type: "product",
    currency: META_CURRENCY,
    ...params,
  });
}

export function trackPurchase(params: MetaEventParams, eventID?: string) {
  trackMetaEvent(
    "Purchase",
    {
      content_type: "product",
      currency: META_CURRENCY,
      ...params,
    },
    eventID ? { eventID } : undefined,
  );
}

export function purchaseDedupeKey(orderNumber: string) {
  return `soukly_meta_purchase_${orderNumber}`;
}

export function hasTrackedPurchase(orderNumber: string): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.sessionStorage.getItem(purchaseDedupeKey(orderNumber)) === "1";
  } catch {
    return false;
  }
}

export function markPurchaseTracked(orderNumber: string) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(purchaseDedupeKey(orderNumber), "1");
  } catch {
    /* ignore */
  }
}
