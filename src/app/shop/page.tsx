"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Heart, Search, SlidersHorizontal, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store-context";
import type { Category } from "@/lib/types";
import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type SortKey = "featured" | "price-low" | "price-high" | "rating" | "newest";

const CATEGORIES: ("All" | Category)[] = ["All", "Women", "Men", "Accessories"];

function ShopInner() {
  const searchParams = useSearchParams();
  const { products, wishlist, hydrated } = useStore();

  const initialCategory = (searchParams.get("category") as Category | null) ?? "All";
  const initialView = searchParams.get("view");

  const [category, setCategory] = useState<"All" | Category>(
    CATEGORIES.includes(initialCategory) ? initialCategory : "All"
  );
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("featured");
  const [onlyFeatured, setOnlyFeatured] = useState(initialView === "featured");
  const [onlyWishlist, setOnlyWishlist] = useState(initialView === "wishlist");

  const filtered = useMemo(() => {
    let list = [...products];
    if (onlyWishlist) list = list.filter((p) => wishlist.includes(p.id));
    if (category !== "All") list = list.filter((p) => p.category === category);
    if (onlyFeatured) list = list.filter((p) => p.featured);
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }
    switch (sort) {
      case "price-low":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        list.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        list.sort((a, b) => b.rating - a.rating);
        break;
      case "newest":
        list.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
        break;
      default:
        list.sort(
          (a, b) =>
            Number(b.featured) - Number(a.featured) || b.rating - a.rating
        );
    }
    return list;
  }, [products, category, query, sort, onlyFeatured, onlyWishlist, wishlist]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-bold tracking-[0.26em] text-coral-dark uppercase">
          The Collection
        </p>
        <h1 className="mt-2 font-serif text-4xl font-bold text-aqua-dark sm:text-5xl">
          {onlyWishlist ? "Your Wishlist" : "Shop All Pieces"}
        </h1>
        <p className="mt-2 text-muted-foreground">
          Every piece is chosen to stop you mid-scroll. Filter by category, search by name, or
          let our featured edits lead the way.
        </p>
      </div>

      {/* Toolbar */}
      <div className="mt-8 flex flex-col gap-4 rounded-3xl bg-card p-4 shadow-sm ring-1 ring-border/70 lg:flex-row lg:items-center">
        <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 lg:pb-0">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={cn(
                "min-h-11 shrink-0 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition-all",
                category === c
                  ? "bg-aqua text-white shadow-md shadow-black/25"
                  : "bg-secondary text-foreground/70 hover:bg-accent hover:text-coral-dark"
              )}
            >
              {c}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setOnlyFeatured((v) => !v)}
            className={cn(
              "flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition-all",
              onlyFeatured
                ? "bg-coral text-white shadow-md"
                : "bg-secondary text-foreground/70 hover:bg-accent hover:text-coral-dark"
            )}
          >
            <Sparkles className="h-3.5 w-3.5" /> Featured
          </button>
          <button
            type="button"
            onClick={() => setOnlyWishlist((v) => !v)}
            className={cn(
              "flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition-all",
              onlyWishlist
                ? "bg-aqua text-white shadow-md shadow-black/25"
                : "bg-secondary text-foreground/70 hover:bg-accent hover:text-coral-dark"
            )}
          >
            <Heart className={cn("h-3.5 w-3.5", onlyWishlist && "fill-current")} /> Wishlist
            {wishlist.length > 0 && (
              <span className="rounded-full bg-aqua/25 px-1.5 text-[11px] font-bold">
                {wishlist.length}
              </span>
            )}
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center lg:justify-end">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search pieces…"
              className="min-h-11 rounded-full border-border bg-card pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-muted-foreground" />
            <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
              <SelectTrigger className="min-h-11 w-full rounded-full bg-card sm:w-44">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Featured first</SelectItem>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="rating">Top rated</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <p className="mt-6 text-sm text-muted-foreground">
        Showing <span className="font-bold text-aqua-dark">{filtered.length}</span>{" "}
        {filtered.length === 1 ? "piece" : "pieces"}
        {category !== "All" && (
          <>
            {" "}in <span className="font-semibold text-foreground">{category}</span>
          </>
        )}
      </p>

      {!hydrated ? (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-3xl bg-secondary" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-4 rounded-3xl bg-card px-6 py-20 text-center ring-1 ring-border/70">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary">
            <Search className="h-7 w-7 text-coral/60" />
          </span>
          <div>
            <p className="font-serif text-2xl font-semibold text-aqua-dark">
              Nothing matches — yet
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different search, or browse the full collection.
            </p>
          </div>
          <Button
            className="rounded-full bg-aqua text-white hover:bg-aqua-dark"
            onClick={() => {
              setQuery("");
              setCategory("All");
              setOnlyFeatured(false);
              setOnlyWishlist(false);
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-10 w-64 animate-pulse rounded-full bg-secondary" />
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-[3/4] animate-pulse rounded-3xl bg-secondary" />
            ))}
          </div>
        </div>
      }
    >
      <ShopInner />
    </Suspense>
  );
}
