"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CreditCard,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Wallet,
  Zap,
} from "lucide-react";
import { useStore } from "@/lib/store-context";
import { formatINR, discountPercent } from "@/lib/format";
import { ProductCard, colorHex } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function ProductPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { products, addToCart, toggleWishlist, isWishlisted, hydrated } = useStore();

  const product = useMemo(
    () => products.find((p) => p.id === params.id),
    [products, params.id]
  );

  const [imageIdx, setImageIdx] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [sizeError, setSizeError] = useState(false);

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && p.category === product.category)
      .slice(0, 4);
  }, [products, product]);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="aspect-[3/4] animate-pulse rounded-3xl bg-secondary" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 animate-pulse rounded-full bg-secondary" />
            <div className="h-5 w-1/3 animate-pulse rounded-full bg-secondary" />
            <div className="h-24 animate-pulse rounded-3xl bg-secondary" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-4 py-24 text-center">
        <p className="font-serif text-3xl font-bold text-aqua-dark">Piece not found</p>
        <p className="text-muted-foreground">
          This piece may have sold out or moved. Explore the full collection instead.
        </p>
        <Button asChild className="rounded-full bg-aqua text-white hover:bg-aqua-dark">
          <Link href="/shop">Back to Shop</Link>
        </Button>
      </div>
    );
  }

  const off = discountPercent(product.price, product.compareAtPrice);
  const soldOut = product.stock <= 0;
  const wished = isWishlisted(product.id);
  const gallery = [product.image, ...product.gallery.filter((g) => g !== product.image)];

  const handleAdd = (buyNow: boolean) => {
    if (!size) {
      setSizeError(true);
      toast.error("Please choose a size first");
      return;
    }
    addToCart(
      {
        productId: product.id,
        name: product.name,
        image: product.image,
        price: product.price,
        size,
        color: color ?? product.colors[0],
      },
      qty
    );
    if (buyNow) {
      router.push("/checkout");
    } else {
      toast.success(`${product.name} added to bag`, {
        description: `${color ?? product.colors[0]} · Size ${size} · Qty ${qty}`,
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-28 sm:px-6 sm:pb-8 lg:px-8">
      <Link
        href="/shop"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-coral-dark hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to shop
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="relative overflow-hidden rounded-[2rem] shadow-lg ring-1 ring-border/60">
            <div className="aspect-[3/4] w-full bg-secondary">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={gallery[imageIdx]}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute top-4 left-4 flex flex-col gap-1.5">
              {product.isNew && (
                <Badge className="rounded-full bg-coral px-3 py-1 text-[11px] font-bold tracking-wide text-white uppercase shadow">
                  New In
                </Badge>
              )}
              {product.bestseller && (
                <Badge className="rounded-full bg-aqua px-3 py-1 text-[11px] font-bold tracking-wide text-white uppercase shadow">
                  Bestseller
                </Badge>
              )}
              {off && (
                <Badge className="rounded-full bg-aqua px-3 py-1 text-[11px] font-bold tracking-wide text-white uppercase shadow">
                  Save {off}%
                </Badge>
              )}
            </div>
            {soldOut && (
              <div className="absolute inset-0 flex items-center justify-center bg-aqua/60 backdrop-blur-[2px]">
                <span className="rounded-full bg-aqua px-5 py-2 text-sm font-bold tracking-[0.2em] text-white uppercase">
                  Sold Out
                </span>
              </div>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="no-scrollbar mt-4 flex gap-3 overflow-x-auto pb-1">
              {gallery.map((g, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setImageIdx(i)}
                  className={cn(
                    "h-20 w-16 shrink-0 overflow-hidden rounded-2xl ring-2 transition-all",
                    imageIdx === i
                      ? "ring-coral"
                      : "opacity-70 ring-transparent hover:opacity-100"
                  )}
                  aria-label={`View image ${i + 1}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <p className="text-xs font-bold tracking-[0.26em] text-coral-dark uppercase">
            {product.category} · A Fashion Project
          </p>
          <h1 className="mt-2 font-serif text-4xl leading-tight font-bold text-aqua-dark sm:text-5xl">
            {product.name}
          </h1>
          <p className="mt-2 font-serif text-xl text-aqua-dark italic">“{product.tagline}”</p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "h-4 w-4",
                    i < Math.round(product.rating)
                      ? "fill-coral text-coral"
                      : "text-muted-foreground/40"
                  )}
                />
              ))}
            </span>
            <span className="text-sm font-semibold">{product.rating.toFixed(1)}</span>
            <span className="text-sm text-muted-foreground">
              · {product.reviews} reviews
            </span>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-bold",
                soldOut
                  ? "bg-destructive/10 text-destructive"
                  : product.stock <= 5
                    ? "bg-aqua/10 text-aqua-dark"
                    : "bg-coral/15 text-coral-dark"
              )}
            >
              {soldOut
                ? "Sold out"
                : product.stock <= 5
                  ? `Only ${product.stock} left`
                  : "In stock"}
            </span>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-4xl font-bold text-aqua-dark">{formatINR(product.price)}</span>
            {product.compareAtPrice && (
              <>
                <span className="text-xl text-muted-foreground line-through">
                  {formatINR(product.compareAtPrice)}
                </span>
                {off && (
                  <span className="rounded-full bg-coral/15 px-2.5 py-1 text-sm font-bold text-coral-dark">
                    {off}% OFF
                  </span>
                )}
              </>
            )}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Inclusive of all taxes · EMI available on cards
          </p>

          <p className="mt-6 leading-relaxed text-foreground/85">{product.description}</p>

          {/* Colour */}
          <div className="mt-7">
            <p className="text-sm font-semibold">
              Colour:{" "}
              <span className="font-normal text-muted-foreground">
                {color ?? product.colors[0]}
              </span>
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              {product.colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  title={c}
                  aria-label={`Colour ${c}`}
                  onClick={() => setColor(c)}
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-full ring-2 ring-offset-2 ring-offset-background transition-all",
                    (color ?? product.colors[0]) === c
                      ? "ring-coral"
                      : "ring-border hover:ring-coral/50"
                  )}
                  style={{ backgroundColor: colorHex(c) }}
                >
                  {(color ?? product.colors[0]) === c && (
                    <Check className="h-4 w-4 text-aqua-dark drop-shadow" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Size */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">
                Size{" "}
                {size && <span className="font-normal text-muted-foreground">· {size}</span>}
              </p>
              <button
                type="button"
                onClick={() => toast.info("True to size — order your usual size.")}
                className="text-xs font-medium text-coral-dark hover:underline"
              >
                Size guide
              </button>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setSize(s);
                    setSizeError(false);
                  }}
                  className={cn(
                    "min-h-11 min-w-12 rounded-full px-4 py-2.5 text-sm font-semibold ring-1 transition-all",
                    size === s
                      ? "bg-aqua text-white shadow-md shadow-black/25 ring-coral"
                      : "bg-card text-foreground ring-border hover:ring-coral/60",
                    sizeError && size !== s && "ring-destructive/60"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
            {sizeError && (
              <p className="mt-2 text-xs font-medium text-destructive">
                Please select a size to continue
              </p>
            )}
          </div>

          {/* Qty + actions */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-full bg-card p-1.5 ring-1 ring-border">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary transition hover:bg-accent sm:h-9 sm:w-9"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center font-bold">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary transition hover:bg-accent sm:h-9 sm:w-9"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <Button
              onClick={() => handleAdd(false)}
              disabled={soldOut}
              className="flex-1 rounded-full bg-aqua py-6 text-base font-semibold text-white shadow-lg shadow-black/20 hover:bg-aqua-dark disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none sm:flex-none sm:px-8"
            >
              <ShoppingBag className="h-4 w-4" />
              Add to Bag
            </Button>
            <Button
              onClick={() => handleAdd(true)}
              disabled={soldOut}
              variant="outline"
              className="flex-1 rounded-full border-coral/50 py-6 text-base font-semibold text-coral-dark hover:bg-coral/10 sm:flex-none sm:px-8"
            >
              <Zap className="h-4 w-4 text-coral" />
              Buy Now
            </Button>
            <button
              type="button"
              aria-label="Toggle wishlist"
              onClick={() => {
                toggleWishlist(product.id);
                toast[wished ? "info" : "success"](
                  wished ? "Removed from wishlist" : "Saved to wishlist"
                );
              }}
              className={cn(
                "flex h-12 w-12 items-center justify-center rounded-full ring-1 transition-all hover:scale-105",
                wished
                  ? "bg-aqua text-white ring-coral"
                  : "bg-card text-aqua-dark ring-border hover:ring-coral/50"
              )}
            >
              <Heart className={cn("h-5 w-5", wished && "fill-current")} />
            </button>
          </div>

          <Separator className="my-7" />

          <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
            <div className="flex items-start gap-2.5 rounded-2xl bg-card p-3.5 ring-1 ring-border/70">
              <Truck className="mt-0.5 h-4.5 w-4.5 shrink-0 text-coral" />
              <span>
                <span className="font-semibold">Free shipping</span>
                <br />
                <span className="text-muted-foreground">On orders over ₹4,999</span>
              </span>
            </div>
            <div className="flex items-start gap-2.5 rounded-2xl bg-card p-3.5 ring-1 ring-border/70">
              <RotateCcw className="mt-0.5 h-4.5 w-4.5 shrink-0 text-coral" />
              <span>
                <span className="font-semibold">7-day returns</span>
                <br />
                <span className="text-muted-foreground">No questions asked</span>
              </span>
            </div>
            <div className="flex items-start gap-2.5 rounded-2xl bg-card p-3.5 ring-1 ring-border/70">
              <ShieldCheck className="mt-0.5 h-4.5 w-4.5 shrink-0 text-coral" />
              <span>
                <span className="font-semibold">Secure payment</span>
                <br />
                <span className="text-muted-foreground">Card · UPI · COD</span>
              </span>
            </div>
          </div>

          {(product.fabric || product.care) && (
            <div className="mt-6 space-y-2 rounded-2xl bg-secondary/70 p-5 text-sm">
              {product.fabric && (
                <p>
                  <span className="font-semibold text-aqua-dark">Fabric: </span>
                  {product.fabric}
                </p>
              )}
              {product.care && (
                <p>
                  <span className="font-semibold text-aqua-dark">Care: </span>
                  {product.care}
                </p>
              )}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <CreditCard className="h-4 w-4 text-coral" /> All major cards accepted
            <span className="text-border">|</span>
            <Wallet className="h-4 w-4 text-coral" /> UPI &amp; Cash on Delivery available
          </div>
        </div>
      </div>

      {/* Mobile sticky buy bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(11,59,77,0.12)] backdrop-blur-xl sm:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 shrink-0">
            <p className="truncate text-base leading-tight font-bold text-aqua-dark">
              {formatINR(product.price)}
            </p>
            <p className="text-[11px] leading-tight text-muted-foreground">
              {size ? `Size ${size}` : "Select a size"}
            </p>
          </div>
          <Button
            onClick={() => handleAdd(false)}
            disabled={soldOut}
            className="min-h-12 flex-1 rounded-full bg-aqua text-base font-semibold text-white shadow-lg shadow-black/20 hover:bg-aqua-dark disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none"
          >
            <ShoppingBag className="h-4 w-4" />
            {soldOut ? "Sold Out" : "Add to Bag"}
          </Button>
          <Button
            onClick={() => handleAdd(true)}
            disabled={soldOut}
            variant="outline"
            className="min-h-12 flex-1 rounded-full border-coral/50 text-base font-semibold text-coral-dark hover:bg-coral/10 disabled:opacity-50"
          >
            <Zap className="h-4 w-4 text-coral" />
            Buy Now
          </Button>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-20">
          <p className="text-xs font-bold tracking-[0.26em] text-coral-dark uppercase">
            Complete the look
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-aqua-dark sm:text-4xl">
            You may also love
          </h2>
          <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
