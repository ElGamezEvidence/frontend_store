"use client";

import { useEffect, useRef } from "react";
import { META_CURRENCY, trackViewContent } from "@/lib/meta-pixel";

type Props = {
  productId: string;
  name: string;
  value: number;
};

export function MetaViewContent({ productId, name, value }: Props) {
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current || !productId) return;
    sent.current = true;
    trackViewContent({
      content_ids: [productId],
      content_name: name,
      content_type: "product",
      contents: [{ id: productId, quantity: 1, item_price: value }],
      value,
      currency: META_CURRENCY,
    });
  }, [productId, name, value]);

  return null;
}
