"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, Sparkles, X } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const NAV = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Women", href: "/shop?category=Women" },
  { label: "Men", href: "/shop?category=Men" },
  { label: "Accessories", href: "/shop?category=Accessories" },
  { label: "Lookbook", href: "/lookbook" },
];

export function Header({ onCartOpen }: { onCartOpen: () => void }) {
  const { cartCount, settings, wishlist } = useStore();
  const { currentOwner } = useAuth();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-burgundy-light text-mint">
        <p className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 text-center text-[11px] font-medium tracking-[0.14em] uppercase sm:text-xs">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-mint-light" />
          <span className="truncate">{settings.announcement}</span>
        </p>
      </div>

      <div
        className={cn(
          "border-b transition-all duration-300",
          scrolled
            ? "border-border bg-burgundy-light/90 shadow-[0_8px_30px_rgba(94,27,40,0.08)] backdrop-blur-xl"
            : "border-transparent bg-burgundy-light"
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 lg:hidden">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open menu" className="rounded-full">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 bg-burgundy-light">
                <div className="flex flex-col gap-1 pt-6">
                  <p className="px-2 pb-3 font-serif text-xl font-bold text-mint">
                    A Fashion Project
                  </p>
                  {NAV.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-secondary",
                        pathname === item.href.split("?")[0] && "bg-secondary text-mint"
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}
                  <Link
                    href={currentOwner ? "/admin" : "/admin/signin"}
                    onClick={() => setMobileOpen(false)}
                    className="mt-4 rounded-xl bg-burgundy-light px-3 py-2.5 text-center text-sm font-semibold text-mint"
                  >
                    {currentOwner ? "Owner Dashboard" : "Owner Sign In"}
                  </Link>
                </div>
              </SheetContent>
            </Sheet>
          </div>

          <Link href="/" className="group flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-burgundy-light font-serif text-lg font-bold text-mint shadow-md shadow-black/30 transition-transform group-hover:scale-105">
              A
            </span>
            <span className="leading-tight">
              <span className="block font-serif text-lg font-bold tracking-tight text-mint sm:text-xl">
                A Fashion Project
              </span>
              <span className="hidden text-[10px] font-semibold tracking-[0.28em] text-mint uppercase sm:block">
                Editorial Luxury
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href.split("?")[0]) &&
                    (item.href.includes("?")
                      ? pathname + (typeof window !== "undefined" ? window.location.search : "") === item.href ||
                        pathname === item.href.split("?")[0]
                      : true);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm font-medium transition-colors hover:bg-secondary hover:text-mint",
                    active && "bg-secondary text-mint"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="hidden rounded-full sm:inline-flex"
              aria-label="Search"
              asChild
            >
              <Link href="/shop">
                <Search className="h-5 w-5" />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="relative rounded-full"
              aria-label="Wishlist"
              asChild
            >
              <Link href="/shop?view=wishlist">
                <Heart className="h-5 w-5" />
                {wishlist.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-mint text-[10px] font-bold text-burgundy-dark">
                    {wishlist.length}
                  </span>
                )}
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="relative rounded-full"
              aria-label="Open cart"
              onClick={onCartOpen}
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-burgundy-light text-[10px] font-bold text-mint">
                  {cartCount}
                </span>
              )}
            </Button>
            <Button
              asChild
              className="ml-1 hidden rounded-full bg-burgundy-light px-4 text-mint shadow-md shadow-black/25 hover:bg-burgundy md:inline-flex"
            >
              <Link href={currentOwner ? "/admin" : "/admin/signin"}>
                {currentOwner ? (
                  <span className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-mint font-serif text-[11px] font-bold text-burgundy-dark">
                      {currentOwner.name.charAt(0).toUpperCase()}
                    </span>
                    Owner
                  </span>
                ) : (
                  "Owner"
                )}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}

export function MobileMenuClose({ onClose }: { onClose: () => void }) {
  return (
    <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close menu">
      <X className="h-5 w-5" />
    </Button>
  );
}
