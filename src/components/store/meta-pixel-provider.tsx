"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "@/i18n/navigation";
import {
  META_PIXEL_ID,
  ensureMetaPixelInitialized,
  hasMarketingConsent,
  trackPageView,
} from "@/lib/meta-pixel";

/**
 * Keeps Meta Pixel alive across App Router navigations.
 * First PageView is fired by the official bootstrap snippet in layout;
 * subsequent client route changes fire PageView here.
 */
export function MetaPixelProvider() {
  const pathname = usePathname();
  const seenPath = useRef<string | null>(null);

  useEffect(() => {
    if (!META_PIXEL_ID || !hasMarketingConsent()) return;
    ensureMetaPixelInitialized();

    const isFirstPaint = seenPath.current === null;
    seenPath.current = pathname;

    // Bootstrap snippet already sent PageView on first load.
    if (isFirstPaint && window.__SOUKLY_META_BOOTSTRAP_PAGEVIEW__) {
      return;
    }

    // If bootstrap failed, still send PageView on first paint.
    // On later SPA navigations, always send PageView.
    trackPageView();
    if (isFirstPaint) {
      window.__SOUKLY_META_BOOTSTRAP_PAGEVIEW__ = true;
    }
  }, [pathname]);

  if (!META_PIXEL_ID) return null;

  return (
    <noscript>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        height="1"
        width="1"
        style={{ display: "none" }}
        src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
        alt=""
      />
    </noscript>
  );
}
