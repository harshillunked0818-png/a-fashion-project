"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { formatINR } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Progress } from "@/components/ui/progress";

export function CartDrawer({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { cart, cartSubtotal, cartCount, updateQty, removeFromCart, settings } = useStore();

  const freeAbove = settings.freeShippingAbove;
  const progress = Math.min(100, (cartSubtotal / freeAbove) * 100);
  const away = freeAbove - cartSubtotal;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full max-w-md flex-col bg-card p-0 [padding-bottom:env(safe-area-inset-bottom)]"
      >
        <SheetHeader className="border-b border-border px-6 py-5">
          <SheetTitle className="flex items-center gap-2 font-serif text-xl text-aqua-dark">
            <ShoppingBag className="h-5 w-5 text-coral" />
            Your Bag
            {cartCount > 0 && (
              <span className="rounded-full bg-coral px-2.5 py-0.5 text-xs font-bold text-white">
                {cartCount}
              </span>
            )}
          </SheetTitle>
        </SheetHeader>

        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-secondary">
              <ShoppingBag className="h-9 w-9 text-coral/60" />
            </span>
            <div>
              <p className="font-serif text-xl font-semibold text-aqua-dark">
                Your bag is empty
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Beautiful things are waiting. Start with our featured pieces.
              </p>
            </div>
            <Button
              asChild
              className="rounded-full bg-aqua px-6 text-white hover:bg-aqua-dark"
              onClick={() => onOpenChange(false)}
            >
              <Link href="/shop">Continue Shopping</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="border-b border-border bg-secondary/60 px-6 py-4">
              <p className="flex items-center gap-2 text-sm font-medium text-aqua-dark">
                <Truck className="h-4 w-4 text-coral" />
                {away > 0 ? (
                  <>
                    Add <span className="font-bold text-aqua-dark">{formatINR(away)}</span> more for
                    free shipping
                  </>
                ) : (
                  <span className="font-semibold text-coral-dark">
                    You&apos;ve unlocked free shipping
                  </span>
                )}
              </p>
              <Progress value={progress} className="mt-2.5 h-2 bg-secondary [&>div]:bg-aqua" />
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              <ul className="space-y-4">
                {cart.map((item) => (
                  <li
                    key={`${item.productId}-${item.size}-${item.color}`}
                    className="flex gap-4 rounded-2xl bg-card p-3 ring-1 ring-border/70"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-24 w-20 shrink-0 rounded-xl object-cover"
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate font-serif text-[15px] font-semibold text-aqua-dark">
                            {item.name}
                          </p>
                          <button
                            type="button"
                            aria-label="Remove item"
                            onClick={() => removeFromCart(item.productId, item.size, item.color)}
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive sm:h-9 sm:w-9"
                          >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {item.color} · Size {item.size}
                      </p>
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <div className="flex items-center gap-1 rounded-full bg-secondary p-1">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() =>
                              updateQty(item.productId, item.size, item.color, item.qty - 1)
                            }
                            className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary shadow-sm transition hover:bg-aqua/20 sm:h-9 sm:w-9"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-7 text-center text-sm font-bold">{item.qty}</span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() =>
                              updateQty(item.productId, item.size, item.color, item.qty + 1)
                            }
                            className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary shadow-sm transition hover:bg-aqua/20 sm:h-9 sm:w-9"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="font-bold text-aqua-dark">
                          {formatINR(item.price * item.qty)}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-border px-6 py-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="text-lg font-bold text-aqua-dark">
                  {formatINR(cartSubtotal)}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Shipping &amp; discounts calculated at checkout.
              </p>
              <Button
                asChild
                className="mt-4 w-full rounded-full bg-aqua py-6 text-base font-semibold text-white shadow-lg shadow-black/20 hover:bg-aqua-dark"
                onClick={() => onOpenChange(false)}
              >
                <Link href="/checkout">
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="mt-3 w-full text-center text-sm font-medium text-coral-dark hover:underline"
              >
                Continue shopping
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
