"use client";

import { useEffect } from "react";
import { usePathname } from "@/i18n/navigation";
import {
  META_PIXEL_ID,
  ensureMetaPixelInitialized,
  hasMarketingConsent,
  trackPageView,
} from "@/lib/meta-pixel";

/**
 * Single Meta Pixel install for the storefront.
 * Injects fbevents.js via DOM (Cloudflare/OpenNext-safe) and fires PageView
 * on first load + App Router client navigations.
 */
export function MetaPixelProvider() {
  const pathname = usePathname();

  useEffect(() => {
    if (!META_PIXEL_ID || !hasMarketingConsent()) return;
    ensureMetaPixelInitialized();
    trackPageView();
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
