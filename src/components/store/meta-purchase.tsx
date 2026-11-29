"use client";

import { useEffect, useRef } from "react";
import {
  META_CURRENCY,
  hasTrackedPurchase,
  markPurchaseTracked,
  trackPurchase,
} from "@/lib/meta-pixel";

type PurchaseItem = {
  productId: string;
  quantity: number;
  unitPrice?: number;
  lineTotal?: number;
};

type Props = {
  orderNumber: string;
  value: number;
  items: PurchaseItem[];
};

export function MetaPurchase({ orderNumber, value, items }: Props) {
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current || !orderNumber) return;
    if (hasTrackedPurchase(orderNumber)) {
      sent.current = true;
      return;
    }

    const contentIds = items
      .map((item) => item.productId)
      .filter(Boolean);

    if (contentIds.length === 0 && value <= 0) return;

    sent.current = true;
    markPurchaseTracked(orderNumber);

    trackPurchase(
      {
        content_ids: contentIds,
        content_type: "product",
        contents: items.map((item) => ({
          id: item.productId,
          quantity: item.quantity,
          item_price:
            item.unitPrice ??
            (item.quantity > 0 && item.lineTotal != null
              ? item.lineTotal / item.quantity
              : undefined),
        })),
        value,
        currency: META_CURRENCY,
        num_items: items.reduce((sum, item) => sum + item.quantity, 0),
        order_id: orderNumber,
      },
      orderNumber,
    );
  }, [orderNumber, value, items]);

  return null;
}
