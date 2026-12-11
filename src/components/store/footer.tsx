"use client";

import Link from "next/link";
import { CreditCard, Instagram, Mail, MapPin, Phone, ShieldCheck, Truck, Wallet } from "lucide-react";
import { useStore } from "@/lib/store-context";

export function Footer() {
  const { settings } = useStore();

  return (
    <footer className="bg-burgundy-dark text-ivory">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold font-serif text-lg font-bold text-burgundy-dark">
                A
              </span>
              <span className="font-serif text-xl font-bold">A Fashion Project</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ivory/70">
              One-of-a-kind pieces for women and men — curated like an exhibition, delivered like a
              gift to yourself.
            </p>
            <div className="mt-5 flex items-center gap-2 text-sm text-ivory/80">
              <Instagram className="h-4 w-4 text-gold-light" />
              <span>@afashionproject</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold tracking-[0.22em] text-gold-light uppercase">Shop</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/80">
              <li><Link href="/shop?category=Women" className="hover:text-ivory">Women's Fashion</Link></li>
              <li><Link href="/shop?category=Men" className="hover:text-ivory">Men's Fashion</Link></li>
              <li><Link href="/shop?category=Accessories" className="hover:text-ivory">Accessories</Link></li>
              <li><Link href="/shop?view=featured" className="hover:text-ivory">Featured Pieces</Link></li>
              <li><Link href="/lookbook" className="hover:text-ivory">The Lookbook</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold tracking-[0.22em] text-gold-light uppercase">Care &amp; Contact</h4>
            <ul className="mt-4 space-y-3 text-sm text-ivory/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" />
                <span>14 Atelier Lane, Bandra West,<br />Mumbai 400050</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold-light" />
                <span>+91 98200 12345</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold-light" />
                <span>hello@afashionproject.in</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold tracking-[0.22em] text-gold-light uppercase">We Promise</h4>
            <ul className="mt-4 space-y-3 text-sm text-ivory/80">
              <li className="flex items-center gap-2.5">
                <Truck className="h-4 w-4 shrink-0 text-gold-light" />
                <span>Free shipping over ₹{settings.freeShippingAbove.toLocaleString("en-IN")}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-gold-light" />
                <span>Easy 7-day returns, no questions</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CreditCard className="h-4 w-4 shrink-0 text-gold-light" />
                <span>Secure card payments</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Wallet className="h-4 w-4 shrink-0 text-gold-light" />
                <span>UPI &amp; Cash on Delivery available</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-ivory/15 pt-6 text-xs text-ivory/60 sm:flex-row">
          <p>© {new Date().getFullYear()} {settings.storeName}. All rights reserved.</p>
          <p className="flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-gold-light" />
            Payments secured · Card · UPI · COD
          </p>
        </div>
      </div>
    </footer>
  );
}
