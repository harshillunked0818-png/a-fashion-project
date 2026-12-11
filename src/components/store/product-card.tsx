"use client";

import Link from "next/link";
import { Heart, ShoppingBag, Star } from "lucide-react";
import type { Product } from "@/lib/types";
import { useStore } from "@/lib/store-context";
import { formatINR, discountPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const wished = isWishlisted(product.id);
  const off = discountPercent(product.price, product.compareAtPrice);
  const soldOut = product.stock <= 0;

  const quickAdd = () => {
    if (soldOut) return;
    addToCart({
      productId: product.id,
      name: product.name,
      image: product.image,
      price: product.price,
      size: product.sizes[0],
      color: product.colors[0],
    });
    toast.success(`${product.name} added to bag`, {
      description: `${product.colors[0]} · ${product.sizes[0]}`,
    });
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl bg-card shadow-sm ring-1 ring-border/60 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/10">
      <Link href={`/product/${product.id}`} className="relative block overflow-hidden">
        <div className="aspect-[3/4] w-full overflow-hidden bg-secondary">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-aqua-dark/35 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isNew && (
            <Badge className="rounded-full bg-coral px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase shadow">
              New In
            </Badge>
          )}
          {product.bestseller && (
            <Badge className="rounded-full bg-aqua px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase shadow">
              Bestseller
            </Badge>
          )}
          {off && (
            <Badge className="rounded-full bg-aqua px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase shadow">
              −{off}%
            </Badge>
          )}
        </div>

        {soldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-aqua/60 backdrop-blur-[2px]">
            <span className="rounded-full bg-aqua px-4 py-1.5 text-xs font-bold tracking-[0.2em] text-white uppercase">
              Sold Out
            </span>
          </div>
        )}
      </Link>

      <button
        type="button"
        aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
        onClick={() => {
          toggleWishlist(product.id);
          toast[wished ? "info" : "success"](
            wished ? "Removed from wishlist" : "Saved to wishlist"
          );
        }}
        className={cn(
          "absolute top-2 right-2 flex h-11 w-11 items-center justify-center rounded-full shadow-md transition-all hover:scale-110 sm:top-3 sm:right-3 sm:h-9 sm:w-9",
          wished
            ? "bg-aqua text-white"
            : "bg-white/95 text-aqua-dark hover:bg-white"
        )}
      >
        <Heart className={cn("h-4.5 w-4.5", wished && "fill-current")} />
      </button>

      <div className="flex flex-1 flex-col p-3 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold tracking-[0.22em] text-coral-dark uppercase">
            {product.category}
          </span>
          <span className="flex items-center gap-1 text-xs font-semibold text-foreground/80">
            <Star className="h-3.5 w-3.5 fill-coral text-coral" />
            {product.rating.toFixed(1)}
            <span className="font-normal text-muted-foreground">({product.reviews})</span>
          </span>
        </div>

        <Link href={`/product/${product.id}`}>
          <h3 className="mt-1.5 line-clamp-2 font-serif text-base leading-snug font-semibold text-aqua-dark transition-colors hover:text-coral-dark sm:text-lg">
            {product.name}
          </h3>
        </Link>
        <p className="mt-0.5 hidden text-sm text-muted-foreground italic sm:line-clamp-1 sm:block">
          {product.tagline}
        </p>

        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 sm:mt-3">
          <span className="text-base font-bold text-aqua-dark sm:text-lg">
            {formatINR(product.price)}
          </span>
          {product.compareAtPrice && (
            <span className="text-xs text-muted-foreground line-through sm:text-sm">
              {formatINR(product.compareAtPrice)}
            </span>
          )}
        </div>

        <div className="mt-2 flex items-center gap-1.5">
          {product.colors.slice(0, 4).map((c) => (
            <span
              key={c}
              title={c}
              className="h-3.5 w-3.5 rounded-full ring-1 ring-border"
              style={{ backgroundColor: colorHex(c) }}
            />
          ))}
          <span className="ml-1 text-xs text-muted-foreground">
            {product.stock <= 5 && !soldOut ? (
              <span className="font-semibold text-coral-dark">Only {product.stock} left</span>
            ) : (
              `${product.colors.length} colours`
            )}
          </span>
        </div>

        <Button
          onClick={quickAdd}
          disabled={soldOut}
          className="mt-3 min-h-11 w-full rounded-full bg-aqua text-sm text-white shadow-md shadow-black/20 transition-all hover:bg-aqua-dark disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none sm:mt-4 sm:text-base"
        >
          <ShoppingBag className="h-4 w-4" />
          {soldOut ? "Sold Out" : "Add to Bag"}
        </Button>
      </div>
    </article>
  );
}

export function colorHex(name: string): string {
  const map: Record<string, string> = {
    Burgundy: "#8E2A3C",
    Champagne: "#E7D3A7",
    Noir: "#1C1A1A",
    Ivory: "#F5EFE2",
    Camel: "#C19A6B",
    Charcoal: "#3A3A3C",
    Emerald: "#14532D",
    Tan: "#B07D4F",
    Gold: "#C19A3D",
    "Rose Gold": "#E0A899",
    Navy: "#1E2A4A",
    Cream: "#F3EAD8",
    Olive: "#6B7043",
    Sky: "#A8C3E0",
    White: "#FFFFFF",
    "Ivory Stripe": "#F5EFE2",
    Espresso: "#4B2E2A",
    Tortoise: "#7A4A21",
  };
  return map[name] ?? "#C9BBA6";
}
