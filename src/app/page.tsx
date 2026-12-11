"use client";

import Link from "next/link";
import { ArrowRight, BadgePercent, CreditCard, RotateCcw, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { HERO_IMAGE, WOMEN_IMAGE, MEN_IMAGE, DETAILS_IMAGE } from "@/lib/catalog";
import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function HomePage() {
  const { products, hydrated } = useStore();
  const featured = products.filter((p) => p.featured).slice(0, 4);
  const bestsellers = products.filter((p) => p.bestseller).slice(0, 4);
  const newIn = products.filter((p) => p.isNew);

  return (
    <div>
      {/* ---------- HERO ---------- */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={HERO_IMAGE}
            alt="Editorial fashion campaign"
            className="h-full w-full object-cover object-[70%_center]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-burgundy-dark/85 via-burgundy-dark/55 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-burgundy-dark/40 via-transparent to-transparent" />
        </div>

        <div className="relative mx-auto flex min-h-[88vh] max-w-7xl flex-col justify-center px-4 py-24 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <Badge className="rounded-full bg-gold/90 px-4 py-1.5 text-[11px] font-bold tracking-[0.22em] text-burgundy-dark uppercase shadow-lg">
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              The Autumn Atelier Collection
            </Badge>
            <h1 className="mt-6 font-serif text-5xl leading-[1.02] font-bold text-ivory sm:text-6xl lg:text-7xl">
              Wear the
              <span className="block text-gold-light italic">extraordinary</span>
              every day
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-ivory/85 sm:text-lg">
              One-of-a-kind pieces for women and men, curated like an exhibition. When you see it,
              you&apos;ll know — that&apos;s the feeling we design for.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Button
                asChild
                size="lg"
                className="rounded-full bg-gold px-8 py-6 text-base font-bold text-burgundy-dark shadow-xl shadow-black/25 transition hover:bg-gold-light"
              >
                <Link href="/shop">
                  Shop the Collection
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full border-ivory/60 bg-transparent px-8 py-6 text-base font-semibold text-ivory backdrop-blur-sm transition hover:bg-ivory/10 hover:text-ivory"
              >
                <Link href="/lookbook">View Lookbook</Link>
              </Button>
            </div>

            <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-sm text-ivory/85">
              <span className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-gold-light" /> Free shipping over ₹4,999
              </span>
              <span className="flex items-center gap-2">
                <RotateCcw className="h-4 w-4 text-gold-light" /> 7-day easy returns
              </span>
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-gold-light" /> Card · UPI · COD
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- CATEGORY TILES ---------- */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              title: "Women",
              subtitle: "Silk, structure & statement pieces",
              href: "/shop?category=Women",
              image: WOMEN_IMAGE,
            },
            {
              title: "Men",
              subtitle: "Tailoring with a pulse",
              href: "/shop?category=Men",
              image: MEN_IMAGE,
            },
            {
              title: "Accessories",
              subtitle: "The finishing touch, perfected",
              href: "/shop?category=Accessories",
              image: DETAILS_IMAGE,
            },
          ].map((tile) => (
            <Link
              key={tile.title}
              href={tile.href}
              className="group relative block overflow-hidden rounded-3xl shadow-md"
            >
              <div className="aspect-[4/3] w-full overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={tile.image}
                  alt={tile.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-burgundy-dark/80 via-burgundy-dark/20 to-transparent" />
              <div className="absolute right-0 bottom-0 left-0 p-6">
                <p className="text-[11px] font-bold tracking-[0.24em] text-gold-light uppercase">
                  Explore
                </p>
                <h3 className="mt-1 font-serif text-3xl font-bold text-ivory">{tile.title}</h3>
                <p className="mt-1 text-sm text-ivory/80">{tile.subtitle}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-light transition-transform group-hover:translate-x-1">
                  Shop now <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- FEATURED SHOWCASE ---------- */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.26em] text-gold-dark uppercase">
              Handpicked for you
            </p>
            <h2 className="mt-2 font-serif text-4xl font-bold text-burgundy-dark sm:text-5xl">
              Featured Pieces
            </h2>
            <p className="mt-2 max-w-lg text-muted-foreground">
              The pieces our stylists can&apos;t stop talking about — limited runs, endless
              compliments.
            </p>
          </div>
          <Button
            asChild
            variant="outline"
            className="rounded-full border-burgundy/30 text-burgundy hover:bg-secondary hover:text-burgundy"
          >
            <Link href="/shop?view=featured">
              View all featured <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {hydrated && featured.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-[3/4] animate-pulse rounded-3xl bg-secondary" />
            ))}
          </div>
        )}
      </section>

      {/* ---------- EDITORIAL SPLIT ---------- */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-[2rem] bg-burgundy-dark shadow-xl lg:grid-cols-2">
          <div className="relative min-h-80">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={DETAILS_IMAGE}
              alt="Craftsmanship details"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-burgundy-dark/30" />
          </div>
          <div className="flex flex-col justify-center p-8 sm:p-12">
            <p className="text-xs font-bold tracking-[0.26em] text-gold-light uppercase">
              The Craft
            </p>
            <h2 className="mt-3 font-serif text-4xl leading-tight font-bold text-ivory">
              Details you can feel before you even touch them
            </h2>
            <p className="mt-4 leading-relaxed text-ivory/75">
              Hand-finished seams. Mulberry silk that pours like water. Leather that ages into
              character. Every piece in A Fashion Project is chosen for the moment you first see
              it — and the hundred moments after.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-ivory/85">
              <li className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 shrink-0 text-gold-light" />
                Limited runs — when it&apos;s gone, it&apos;s gone
              </li>
              <li className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-gold-light" />
                Quality-checked twice before dispatch
              </li>
              <li className="flex items-center gap-2.5">
                <CreditCard className="h-4 w-4 shrink-0 text-gold-light" />
                Pay by card, UPI, or cash on delivery
              </li>
            </ul>
            <div className="mt-8">
              <Button
                asChild
                className="rounded-full bg-gold px-7 py-5 font-bold text-burgundy-dark shadow-lg hover:bg-gold-light"
              >
                <Link href="/shop">
                  Discover Your Piece <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- BESTSELLERS ---------- */}
      <section className="mx-auto max-w-7xl px-4 pt-20 pb-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.26em] text-gold-dark uppercase">
              Loved to pieces
            </p>
            <h2 className="mt-2 font-serif text-4xl font-bold text-burgundy-dark sm:text-5xl">
              Bestsellers
            </h2>
          </div>
          <Button
            asChild
            variant="outline"
            className="rounded-full border-burgundy/30 text-burgundy hover:bg-secondary hover:text-burgundy"
          >
            <Link href="/shop">
              Shop everything <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {hydrated && bestsellers.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {bestsellers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-[3/4] animate-pulse rounded-3xl bg-secondary" />
            ))}
          </div>
        )}
      </section>

      {/* ---------- PROMO STRIP ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-burgundy to-burgundy-dark px-8 py-12 text-center shadow-xl sm:px-12">
          <div className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-gold/20 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-gold/10 blur-2xl" />
          <BadgePercent className="mx-auto h-10 w-10 text-gold-light" />
          <h2 className="mx-auto mt-4 max-w-2xl font-serif text-3xl font-bold text-ivory sm:text-4xl">
            First order? Take 10% off with{" "}
            <span className="text-gold-light italic">WELCOME10</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-ivory/75">
            Plus complimentary shipping on orders over ₹4,999. Because beautiful things should
            arrive beautifully.
          </p>
          <Button
            asChild
            className="mt-7 rounded-full bg-ivory px-8 py-5 font-bold text-burgundy shadow-lg hover:bg-white"
          >
            <Link href="/shop">
              Start Shopping <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* ---------- NEW IN STRIP ---------- */}
      {hydrated && newIn.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-[0.26em] text-gold-dark uppercase">Just landed</p>
          <h2 className="mt-2 font-serif text-4xl font-bold text-burgundy-dark">New In</h2>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {newIn.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
