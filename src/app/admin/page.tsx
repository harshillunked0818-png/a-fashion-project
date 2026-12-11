"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowDownRight,
  ArrowUpRight,
  IndianRupee,
  Package,
  ShoppingBag,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useStore } from "@/lib/store-context";
import { formatINR, formatDateTime } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  trend,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ElementType;
  trend?: number;
}) {
  return (
    <Card className="rounded-3xl border-border/70 bg-card shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-burgundy/10">
          <Icon className="h-4.5 w-4.5 text-burgundy" />
        </span>
      </CardHeader>
      <CardContent>
        <p className="font-serif text-3xl font-bold text-burgundy-dark">{value}</p>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          {trend !== undefined && (
            <span
              className={cn(
                "flex items-center gap-0.5 font-bold",
                trend >= 0 ? "text-emerald-700" : "text-destructive"
              )}
            >
              {trend >= 0 ? (
                <ArrowUpRight className="h-3.5 w-3.5" />
              ) : (
                <ArrowDownRight className="h-3.5 w-3.5" />
              )}
              {Math.abs(trend).toFixed(1)}%
            </span>
          )}
          {sub}
        </p>
      </CardContent>
    </Card>
  );
}

export default function AdminDashboardPage() {
  const { sales, orders, products, hydrated } = useStore();

  const stats = useMemo(() => {
    const sorted = [...sales].sort((a, b) => a.date.localeCompare(b.date));
    const sum = (arr: typeof sorted) => arr.reduce((s, r) => s + r.revenue, 0);
    const count = (arr: typeof sorted) => arr.reduce((s, r) => s + r.orders, 0);

    const today = sorted[sorted.length - 1];
    const yesterday = sorted[sorted.length - 2];
    const last7 = sorted.slice(-7);
    const prev7 = sorted.slice(-14, -7);
    const last30 = sorted.slice(-30);
    const prev30 = sorted.slice(-60, -30);

    const pct = (cur: number, prev: number) =>
      prev === 0 ? 0 : ((cur - prev) / prev) * 100;

    return {
      todayRevenue: today?.revenue ?? 0,
      todayTrend: today && yesterday ? pct(today.revenue, yesterday.revenue) : 0,
      weekRevenue: sum(last7),
      weekTrend: pct(sum(last7), sum(prev7)),
      weekOrders: count(last7),
      monthRevenue: sum(last30),
      monthTrend: pct(sum(last30), sum(prev30)),
      monthOrders: count(last30),
      totalRevenue: sum(sorted),
    };
  }, [sales]);

  const lowStock = products.filter((p) => p.stock <= 5).sort((a, b) => a.stock - b.stock);
  const recentOrders = orders.slice(0, 5);
  const topProducts = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; revenue: number }>();
    orders.forEach((o) => {
      if (o.status === "Cancelled") return;
      o.items.forEach((i) => {
        const cur = map.get(i.productId) ?? { name: i.name, qty: 0, revenue: 0 };
        cur.qty += i.qty;
        cur.revenue += i.price * i.qty;
        map.set(i.productId, cur);
      });
    });
    return [...map.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [orders]);

  if (!hydrated) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-36 animate-pulse rounded-3xl bg-secondary" />
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.26em] text-gold-dark uppercase">
            Owner Dashboard
          </p>
          <h1 className="mt-1.5 font-serif text-4xl font-bold text-burgundy-dark">
            Good day, Boss
          </h1>
          <p className="mt-1 text-muted-foreground">
            Here&apos;s how A Fashion Project is performing right now.
          </p>
        </div>
        <Button
          asChild
          className="rounded-full bg-burgundy text-ivory shadow-md shadow-burgundy/25 hover:bg-burgundy-dark"
        >
          <Link href="/admin/sales">
            <TrendingUp className="h-4 w-4" /> Open Sales Tracker
          </Link>
        </Button>
      </div>

      {/* KPI cards */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Today's Revenue"
          value={formatINR(stats.todayRevenue)}
          sub="vs yesterday"
          icon={IndianRupee}
          trend={stats.todayTrend}
        />
        <StatCard
          label="Last 7 Days"
          value={formatINR(stats.weekRevenue)}
          sub={`${stats.weekOrders} orders this week`}
          icon={TrendingUp}
          trend={stats.weekTrend}
        />
        <StatCard
          label="Last 30 Days"
          value={formatINR(stats.monthRevenue)}
          sub={`${stats.monthOrders} orders this month`}
          icon={ShoppingBag}
          trend={stats.monthTrend}
        />
        <StatCard
          label="Total Revenue"
          value={formatINR(stats.totalRevenue)}
          sub="all-time tracked sales"
          icon={Sparkles}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Recent orders */}
        <Card className="rounded-3xl border-border/70 bg-card shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-serif text-xl text-burgundy-dark">Recent Orders</CardTitle>
            <Button asChild variant="ghost" size="sm" className="text-burgundy hover:bg-secondary">
              <Link href="/admin/orders">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No orders yet — they&apos;ll appear here the moment a customer checks out.
              </p>
            ) : (
              <ul className="space-y-3">
                {recentOrders.map((o) => (
                  <li
                    key={o.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-secondary/60 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-burgundy-dark">
                        {o.customerName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {o.id} · {formatDateTime(o.createdAt)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Badge
                        variant="secondary"
                        className="rounded-full bg-ivory text-burgundy ring-1 ring-border"
                      >
                        {o.status}
                      </Badge>
                      <span className="font-bold text-burgundy">{formatINR(o.total)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Low stock */}
        <Card className="rounded-3xl border-border/70 bg-card shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-serif text-xl text-burgundy-dark">Low Stock Alert</CardTitle>
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="text-burgundy hover:bg-secondary"
            >
              <Link href="/admin/products">
                Manage stock <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {lowStock.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                All pieces are comfortably stocked.
              </p>
            ) : (
              <ul className="space-y-3">
                {lowStock.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center gap-3 rounded-2xl bg-secondary/60 px-4 py-3"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.image}
                      alt={p.name}
                      className="h-11 w-9 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-burgundy-dark">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.category}</p>
                    </div>
                    <Badge
                      className={cn(
                        "rounded-full",
                        p.stock === 0
                          ? "bg-destructive text-destructive-foreground"
                          : "bg-gold text-burgundy-dark"
                      )}
                    >
                      {p.stock === 0 ? "Sold out" : `${p.stock} left`}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top sellers from real orders */}
      {topProducts.length > 0 && (
        <Card className="mt-6 rounded-3xl border-border/70 bg-card shadow-sm">
          <CardHeader>
            <CardTitle className="font-serif text-xl text-burgundy-dark">
              Top Sellers (from orders)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {topProducts.map((t, i) => (
                <div
                  key={t.name}
                  className="rounded-2xl bg-secondary/60 p-4 text-center"
                >
                  <p className="font-serif text-2xl font-bold text-gold-dark">#{i + 1}</p>
                  <p className="mt-1 truncate text-sm font-semibold text-burgundy-dark">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.qty} sold</p>
                  <p className="mt-1 font-bold text-burgundy">{formatINR(t.revenue)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick actions */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Add a Product", desc: "Launch a new piece", href: "/admin/products", icon: Package },
          { label: "Create a Discount", desc: "Boost weekend sales", href: "/admin/discounts", icon: Sparkles },
          { label: "Review Orders", desc: "Confirm & ship pending", href: "/admin/orders", icon: ShoppingBag },
        ].map((a) => {
          const Icon = a.icon;
          return (
            <Link
              key={a.label}
              href={a.href}
              className="group flex items-center gap-4 rounded-3xl bg-burgundy-dark p-5 text-ivory shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold text-burgundy-dark">
                <Icon className="h-5 w-5" />
              </span>
              <span className="flex-1">
                <span className="block font-semibold">{a.label}</span>
                <span className="block text-sm text-ivory/70">{a.desc}</span>
              </span>
              <ArrowRight className="h-4 w-4 text-gold-light transition-transform group-hover:translate-x-1" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
