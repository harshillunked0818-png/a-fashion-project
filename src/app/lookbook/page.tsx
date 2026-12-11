"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { LOOKBOOK_BG } from "@/lib/catalog";
import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";

export default function LookbookPage() {
  const { products, hydrated } = useStore();
  const featured = products.filter((p) => p.featured);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={LOOKBOOK_BG}
            alt="Lookbook campaign"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-burgundy-dark/55" />
        </div>
        <div className="relative mx-auto flex max-w-7xl flex-col items-center px-4 py-24 text-center sm:px-6 lg:px-8">
          <p className="flex items-center gap-2 text-xs font-bold tracking-[0.3em] text-gold-light uppercase">
            <Sparkles className="h-4 w-4" /> The Lookbook <Sparkles className="h-4 w-4" />
          </p>
          <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-tight font-bold text-ivory sm:text-6xl">
            Moments, dressed <span className="text-gold-light italic">beautifully</span>
          </h1>
          <p className="mt-4 max-w-xl text-ivory/85">
            Our featured pieces, styled as stories. Tap any look to make it yours — each one is a
            limited run.
          </p>
          <Button
            asChild
            className="mt-8 rounded-full bg-gold px-8 py-5 font-bold text-burgundy-dark shadow-xl hover:bg-gold-light"
          >
            <Link href="/shop">
              Shop the Looks <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Editorial grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.26em] text-gold-dark uppercase">
              Featured stories
            </p>
            <h2 className="mt-2 font-serif text-4xl font-bold text-burgundy-dark">
              This season&apos;s icons
            </h2>
          </div>
          <p className="max-w-sm text-sm text-muted-foreground">
            Shot like a campaign, priced like a gift. These are the pieces people stop us to ask
            about.
          </p>
        </div>

        {!hydrated ? (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="aspect-[3/4] animate-pulse rounded-3xl bg-secondary" />
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="mt-10 rounded-3xl bg-card px-6 py-16 text-center ring-1 ring-border/70">
            <p className="font-serif text-2xl font-semibold text-burgundy-dark">
              New stories coming soon
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Our stylists are curating the next chapter.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p, i) => (
              <div key={p.id} className={i % 3 === 1 ? "lg:translate-y-8" : ""}>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] bg-burgundy-dark px-8 py-12 text-center shadow-xl">
          <h2 className="mx-auto max-w-2xl font-serif text-3xl font-bold text-ivory sm:text-4xl">
            Your story starts with <span className="text-gold-light italic">one piece</span>
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-ivory/75">
            Use code <span className="font-bold text-gold-light">WELCOME10</span> for 10% off your
            first order, plus free shipping over ₹4,999.
          </p>
          <Button
            asChild
            className="mt-7 rounded-full bg-gold px-8 py-5 font-bold text-burgundy-dark shadow-lg hover:bg-gold-light"
          >
            <Link href="/shop">
              Shop Now <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
