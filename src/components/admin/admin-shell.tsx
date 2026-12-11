"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BadgePercent,
  BarChart3,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  ShoppingBag,
  Store,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const NAV = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Products & Stock", href: "/admin/products", icon: Package },
  { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
  { label: "Discounts", href: "/admin/discounts", icon: BadgePercent },
  { label: "Sales Tracker", href: "/admin/sales", icon: BarChart3 },
  { label: "Store Settings", href: "/admin/settings", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentOwner, signOut } = useAuth();

  const handleSignOut = () => {
    signOut();
    toast.success("Signed out. See you soon!");
    router.replace("/admin/signin");
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="flex">
        {/* Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-secondary text-foreground lg:flex">
          <div className="flex items-center gap-2.5 px-6 py-6">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-coral font-serif text-lg font-bold text-white">
              A
            </span>
            <span className="leading-tight">
              <span className="block font-serif text-base font-bold">A Fashion Project</span>
              <span className="text-[10px] font-semibold tracking-[0.24em] text-coral-dark uppercase">
                Owner Control
              </span>
            </span>
          </div>

          <nav className="flex-1 space-y-1 px-3">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-coral text-white shadow-md"
                      : "text-foreground/70 hover:bg-aqua/15 hover:text-aqua-dark"
                  )}
                >
                  <Icon className="h-4.5 w-4.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="space-y-1 px-3 pb-6">
            {currentOwner && (
              <div className="mb-3 flex items-center gap-3 rounded-2xl bg-aqua/15 px-3.5 py-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-coral font-serif text-sm font-bold text-white">
                  {currentOwner.name.charAt(0).toUpperCase()}
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="block truncate text-sm font-semibold text-aqua-dark">
                    {currentOwner.name}
                  </span>
                  <span className="block truncate text-[11px] text-foreground/60">
                    {currentOwner.email}
                  </span>
                </span>
              </div>
            )}
            <Link
              href="/"
              className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-foreground/70 transition-colors hover:bg-aqua/15 hover:text-aqua-dark"
            >
              <Store className="h-4.5 w-4.5" />
              View Storefront
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-foreground/70 transition-colors hover:bg-aqua/15 hover:text-aqua-dark"
            >
              <LogOut className="h-4.5 w-4.5" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main */}
        <div className="min-w-0 flex-1">
          {/* Mobile top bar */}
          <div className="sticky top-0 z-30 border-b border-border bg-white text-foreground lg:hidden">
            <div className="flex items-center justify-between px-4 py-3">
              <span className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-coral font-serif text-sm font-bold text-white">
                  A
                </span>
                <span className="font-serif font-bold">Owner Control</span>
              </span>
              <span className="flex items-center gap-2">
                <Link
                  href="/"
                  className="flex min-h-11 items-center gap-1.5 rounded-full bg-secondary px-3.5 py-1.5 text-xs font-semibold text-aqua-dark"
                >
                  <Store className="h-3.5 w-3.5" /> Store
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  aria-label="Sign out"
                  className="flex min-h-11 items-center gap-1.5 rounded-full bg-secondary px-3.5 py-1.5 text-xs font-semibold text-aqua-dark"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign out
                </button>
              </span>
            </div>
            <nav className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 pb-3">
              {NAV.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap",
                      active
                        ? "bg-coral text-white"
                        : "bg-secondary text-foreground/70"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
