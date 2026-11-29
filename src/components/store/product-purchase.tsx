"use client";

import { useMemo, useState } from "react";
import { ShoppingBag } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/utils";
import { META_CURRENCY, trackAddToCart } from "@/lib/meta-pixel";

type Variant = {
  id: string;
  name: string;
  sku: string;
  price: number | null;
  isAvailable: boolean;
};

type Props = {
  product: {
    id: string;
    name: string;
    sku: string;
    price: number;
    imageUrl?: string | null;
    variants: Variant[];
  };
};

export function ProductPurchase({ product }: Props) {
  const t = useTranslations("product");
  const router = useRouter();
  const addItem = useCart((s) => s.addItem);
  const [variantId, setVariantId] = useState<string | null>(product.variants[0]?.id ?? null);
  const [quantity, setQuantity] = useState(1);

  const selected = useMemo(
    () => product.variants.find((v) => v.id === variantId) ?? null,
    [product.variants, variantId],
  );

  const price = selected?.price ?? product.price;
  const sku = selected?.sku ?? product.sku;

  function addToCart() {
    if (product.variants.length > 0 && !selected) {
      toast.error("Variante requise");
      return;
    }
    if (selected && !selected.isAvailable) {
      toast.error(t("outOfStock"));
      return;
    }
    addItem({
      productId: product.id,
      variantId: selected?.id ?? null,
      name: product.name,
      variantName: selected?.name ?? null,
      sku,
      price,
      imageUrl: product.imageUrl,
      quantity,
    });
    trackAddToCart({
      content_ids: [product.id],
      content_name: product.name,
      content_type: "product",
      contents: [{ id: product.id, quantity, item_price: price }],
      value: price * quantity,
      currency: META_CURRENCY,
      num_items: quantity,
    });
    toast.success(t("addToCart"));
  }

  function buyNow() {
    addToCart();
    router.push("/checkout");
  }

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <p className="text-2xl font-semibold tracking-tight md:text-3xl">{formatMoney(price)}</p>
        <p className="text-xs text-muted-foreground">
          {t("sku")} <span className="font-mono">{sku}</span>
        </p>
      </div>

      {product.variants.length > 0 ? (
        <div className="space-y-2">
          <p className="text-sm font-medium">{t("variants")}</p>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((variant) => (
              <button
                key={variant.id}
                type="button"
                disabled={!variant.isAvailable}
                onClick={() => setVariantId(variant.id)}
                className={`rounded-xl border px-4 py-2 text-sm ${
                  variantId === variant.id
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border"
                } disabled:opacity-40`}
              >
                {variant.name}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="space-y-2">
        <p className="text-sm font-medium">{t("quantity")}</p>
        <div className="inline-flex items-center rounded-xl border border-border">
          <button type="button" className="px-3 py-2" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>
            -
          </button>
          <span className="min-w-10 text-center text-sm font-medium">{quantity}</span>
          <button type="button" className="px-3 py-2" onClick={() => setQuantity((q) => Math.min(50, q + 1))}>
            +
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <Button
          size="lg"
          onClick={buyNow}
          className="h-14 w-full text-base font-bold tracking-wide shadow-md ring-2 ring-primary/25"
        >
          <ShoppingBag className="h-5 w-5" />
          {t("buyNow")}
        </Button>
        <p className="text-center text-xs font-medium text-muted-foreground">{t("buyNowHint")}</p>
        <Button size="lg" variant="outline" onClick={addToCart} className="h-12 w-full">
          {t("addToCart")}
        </Button>
      </div>
    </div>
  );
}
