"use client";

import { useMemo, useState } from "react";
import { Banknote, CreditCard, Package, Smartphone } from "lucide-react";
import { useStore } from "@/lib/store-context";
import type { OrderStatus } from "@/lib/types";
import { formatINR, formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const STATUSES: OrderStatus[] = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"];

const STATUS_STYLES: Record<OrderStatus, string> = {
  Pending: "bg-coral/15 text-coral-dark ring-coral/40",
  Confirmed: "bg-coral/10 text-coral-dark ring-coral/30",
  Shipped: "bg-aqua/15 text-aqua-dark ring-aqua/30",
  Delivered: "bg-coral/20 text-coral-dark ring-coral/40",
  Cancelled: "bg-destructive/10 text-destructive ring-destructive/25",
};

function paymentLabel(method: string) {
  if (method === "card") return { label: "Card", icon: CreditCard };
  if (method === "upi") return { label: "UPI", icon: Smartphone };
  return { label: "COD", icon: Banknote };
}

export default function AdminOrdersPage() {
  const { orders, updateOrderStatus, hydrated } = useStore();
  const [filter, setFilter] = useState<string>("All");

  const filtered = useMemo(
    () => (filter === "All" ? orders : orders.filter((o) => o.status === filter)),
    [orders, filter]
  );

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: orders.length };
    STATUSES.forEach((s) => {
      c[s] = orders.filter((o) => o.status === s).length;
    });
    return c;
  }, [orders]);

  const revenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((s, o) => s + o.total, 0);

  return (
    <div>
      <p className="text-xs font-bold tracking-[0.26em] text-coral-dark uppercase">Owner Control</p>
      <h1 className="mt-1.5 font-serif text-4xl font-bold text-aqua-dark">Orders</h1>
      <p className="mt-1 text-muted-foreground">
        {orders.length} order(s) · {formatINR(revenue)} collected (excluding cancelled)
      </p>

      {/* Status filter pills */}
      <div className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
        {["All", ...STATUSES].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={cn(
              "flex min-h-11 shrink-0 items-center rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition-all",
              filter === s
                ? "bg-aqua text-white shadow-md shadow-black/25"
                : "bg-card text-foreground/70 ring-1 ring-border hover:text-coral-dark"
            )}
          >
            {s}
            <span
              className={cn(
                "ml-1.5 rounded-full px-1.5 text-[11px] font-bold",
                filter === s ? "bg-aqua/25" : "bg-secondary"
              )}
            >
              {counts[s] ?? 0}
            </span>
          </button>
        ))}
      </div>

      {!hydrated ? (
        <div className="mt-6 space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-3xl bg-secondary" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-8 rounded-3xl bg-card px-6 py-16 text-center ring-1 ring-border/70">
          <Package className="mx-auto h-10 w-10 text-coral/50" />
          <p className="mt-3 font-serif text-2xl font-semibold text-aqua-dark">
            No orders here yet
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {filter === "All"
              ? "When customers check out, their orders will appear here instantly."
              : `No orders with status “${filter}”.`}
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {filtered.map((order) => {
            const PayIcon = paymentLabel(order.paymentMethod).icon;
            return (
              <Card key={order.id} className="rounded-3xl border-border/70 bg-card shadow-sm">
                <CardContent className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="flex flex-wrap items-center gap-2">
                        <span className="font-serif text-lg font-bold text-aqua-dark">
                          {order.customerName}
                        </span>
                        <Badge
                          className={cn(
                            "rounded-full ring-1",
                            STATUS_STYLES[order.status]
                          )}
                        >
                          {order.status}
                        </Badge>
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {order.id} · {formatDateTime(order.createdAt)}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {order.email} · {order.phone}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {order.address}, {order.city} — {order.pincode}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-serif text-2xl font-bold text-aqua-dark">
                        {formatINR(order.total)}
                      </p>
                      <p className="mt-1 flex items-center justify-end gap-1.5 text-xs font-medium text-muted-foreground">
                        <PayIcon className="h-3.5 w-3.5 text-coral" />
                        {paymentLabel(order.paymentMethod).label} · {order.paymentStatus}
                      </p>
                      {order.upiTransactionRef && (
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          UPI Ref: {order.upiTransactionRef}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {order.items.map((item, i) => (
                      <span
                        key={i}
                        className="flex items-center gap-2 rounded-full bg-secondary/80 py-1 pr-3 pl-1 text-xs font-medium"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.image}
                          alt=""
                          className="h-6 w-6 rounded-full object-cover"
                        />
                        {item.name} · {item.color} · {item.size} × {item.qty}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
                    <p className="text-xs text-muted-foreground">
                      Subtotal {formatINR(order.subtotal)}
                      {order.discount > 0 && (
                        <>
                          {" "}· Discount −{formatINR(order.discount)} ({order.discountCode})
                        </>
                      )}{" "}
                      · Shipping {order.shipping === 0 ? "FREE" : formatINR(order.shipping)}
                    </p>
                    <div className="flex w-full items-center gap-2 sm:w-auto">
                      <span className="text-sm font-medium text-muted-foreground">Status:</span>
                      <Select
                        value={order.status}
                        onValueChange={(v) => {
                          updateOrderStatus(order.id, v as OrderStatus);
                          toast.success(`Order ${order.id} marked as ${v}`);
                        }}
                      >
                        <SelectTrigger className="min-h-11 w-full rounded-full bg-card sm:w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUSES.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
