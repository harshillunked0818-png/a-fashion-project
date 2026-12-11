"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  IndianRupee,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import { useStore } from "@/lib/store-context";
import { formatINR } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils";

type Range = "day" | "week" | "month" | "year";

const RANGES: { id: Range; label: string }[] = [
  { id: "day", label: "Today" },
  { id: "week", label: "This Week" },
  { id: "month", label: "This Month" },
  { id: "year", label: "This Year" },
];

function fmtAxis(v: number) {
  if (v >= 100000) return `₹${(v / 100000).toFixed(1)}L`;
  if (v >= 1000) return `₹${(v / 1000).toFixed(0)}k`;
  return `₹${v}`;
}

export default function AdminSalesPage() {
  const { sales, hydrated } = useStore();
  const [range, setRange] = useState<Range>("week");

  const sorted = useMemo(
    () => [...sales].sort((a, b) => a.date.localeCompare(b.date)),
    [sales]
  );

  const { current, previous, chartData, label } = useMemo(() => {
    const n = sorted.length;
    let cur: typeof sorted = [];
    let prev: typeof sorted = [];
    let lbl = "";

    if (range === "day") {
      cur = sorted.slice(-1);
      prev = sorted.slice(-2, -1);
      lbl = "today vs yesterday";
    } else if (range === "week") {
      cur = sorted.slice(-7);
      prev = sorted.slice(-14, -7);
      lbl = "last 7 days vs previous 7";
    } else if (range === "month") {
      cur = sorted.slice(-30);
      prev = sorted.slice(-60, -30);
      lbl = "last 30 days vs previous 30";
    } else {
      cur = sorted.slice(-365);
      prev = sorted.slice(-730, -365);
      lbl = "last 12 months vs previous year";
    }

    const sum = (arr: typeof sorted, key: "revenue" | "orders" | "units") =>
      arr.reduce((s, r) => s + r[key], 0);

    const chart =
      range === "year"
        ? cur.reduce<{ label: string; revenue: number; orders: number }[]>((acc, r) => {
            const month = r.date.slice(0, 7);
            const last = acc[acc.length - 1];
            if (last && last.label === month) {
              last.revenue += r.revenue;
              last.orders += r.orders;
            } else {
              const d = new Date(r.date + "T00:00:00");
              acc.push({
                label: d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" }),
                revenue: r.revenue,
                orders: r.orders,
              });
            }
            return acc;
          }, [])
        : cur.map((r) => {
            const d = new Date(r.date + "T00:00:00");
            return {
              label:
                range === "day"
                  ? "Today"
                  : d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" }),
              revenue: r.revenue,
              orders: r.orders,
            };
          });

    return {
      current: {
        revenue: sum(cur, "revenue"),
        orders: sum(cur, "orders"),
        units: sum(cur, "units"),
      },
      previous: {
        revenue: sum(prev, "revenue"),
        orders: sum(prev, "orders"),
        units: sum(prev, "units"),
      },
      chartData: chart,
      label: lbl,
    };
  }, [sorted, range]);

  const pct = (cur: number, prev: number) => (prev === 0 ? 0 : ((cur - prev) / prev) * 100);
  const revTrend = pct(current.revenue, previous.revenue);
  const ordTrend = pct(current.orders, previous.orders);
  const avgOrder = current.orders > 0 ? Math.round(current.revenue / current.orders) : 0;

  const recentDays = sorted.slice(-10).reverse();

  if (!hydrated) {
    return (
      <div className="space-y-5">
        <div className="h-10 w-72 animate-pulse rounded-full bg-secondary" />
        <div className="grid gap-5 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-3xl bg-secondary" />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-3xl bg-secondary" />
      </div>
    );
  }

  return (
    <div>
      <p className="text-xs font-bold tracking-[0.26em] text-coral-dark uppercase">Owner Control</p>
      <h1 className="mt-1.5 font-serif text-4xl font-bold text-aqua-dark">Sales Tracker</h1>
      <p className="mt-1 text-muted-foreground">
        Revenue, orders and units — by day, week, month and year.
      </p>

      {/* Range selector */}
      <div className="no-scrollbar -mx-4 mt-6 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
        <CalendarDays className="h-4.5 w-4.5 shrink-0 text-coral" />
        {RANGES.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => setRange(r.id)}
            className={cn(
              "min-h-11 shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold whitespace-nowrap transition-all",
              range === r.id
                ? "bg-aqua text-white shadow-md shadow-black/25"
                : "bg-card text-foreground/70 ring-1 ring-border hover:text-coral-dark"
            )}
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* KPI cards */}
      <div className="mt-6 grid gap-5 sm:grid-cols-3">
        <Card className="rounded-3xl border-border/70 bg-card shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Revenue · {label}
            </CardTitle>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-aqua/10">
              <IndianRupee className="h-4.5 w-4.5 text-coral" />
            </span>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-3xl font-bold text-aqua-dark">
              {formatINR(current.revenue)}
            </p>
            <p
              className={cn(
                "mt-1 flex items-center gap-1 text-xs font-bold",
                revTrend >= 0 ? "text-aqua" : "text-destructive"
              )}
            >
              {revTrend >= 0 ? (
                <ArrowUpRight className="h-3.5 w-3.5" />
              ) : (
                <ArrowDownRight className="h-3.5 w-3.5" />
              )}
              {Math.abs(revTrend).toFixed(1)}% vs previous period
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-border/70 bg-card shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Orders</CardTitle>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-aqua/10">
              <ShoppingBag className="h-4.5 w-4.5 text-coral" />
            </span>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-3xl font-bold text-aqua-dark">
              {current.orders.toLocaleString("en-IN")}
            </p>
            <p
              className={cn(
                "mt-1 flex items-center gap-1 text-xs font-bold",
                ordTrend >= 0 ? "text-aqua" : "text-destructive"
              )}
            >
              {ordTrend >= 0 ? (
                <ArrowUpRight className="h-3.5 w-3.5" />
              ) : (
                <ArrowDownRight className="h-3.5 w-3.5" />
              )}
              {Math.abs(ordTrend).toFixed(1)}% vs previous period
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-border/70 bg-card shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Avg. Order Value
            </CardTitle>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-aqua/10">
              <TrendingUp className="h-4.5 w-4.5 text-coral" />
            </span>
          </CardHeader>
          <CardContent>
            <p className="font-serif text-3xl font-bold text-aqua-dark">
              {formatINR(avgOrder)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {current.units.toLocaleString("en-IN")} units sold in this period
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Revenue chart */}
      <Card className="mt-6 rounded-3xl border-border/70 bg-card shadow-sm">
        <CardHeader>
          <CardTitle className="font-serif text-xl text-aqua-dark">
            Revenue Trend — {RANGES.find((r) => r.id === range)?.label}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
                <defs>
                  <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#14B8A6" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#14B8A6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#D7E8E4" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "#0B3B4D" }}
                  axisLine={{ stroke: "#0B3B4D" }}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tickFormatter={fmtAxis}
                  tick={{ fontSize: 11, fill: "#0B3B4D" }}
                  axisLine={false}
                  tickLine={false}
                  width={64}
                />
                <Tooltip
                  formatter={(value: number) => [formatINR(value), "Revenue"]}
                  contentStyle={{
                    borderRadius: 16,
                    border: "1px solid #0B3B4D",
                    background: "#0B3B4D",
                    color: "#FFFFFF",
                    fontSize: 13,
                  }}
                  labelStyle={{ color: "#FFFFFF" }}
                  itemStyle={{ color: "#FFFFFF" }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#14B8A6"
                  strokeWidth={2.5}
                  fill="url(#revFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Orders bar chart */}
      <Card className="mt-6 rounded-3xl border-border/70 bg-card shadow-sm">
        <CardHeader>
          <CardTitle className="font-serif text-xl text-aqua-dark">
            Orders — {RANGES.find((r) => r.id === range)?.label}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#D7E8E4" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "#0B3B4D" }}
                  axisLine={{ stroke: "#0B3B4D" }}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#0B3B4D" }}
                  axisLine={false}
                  tickLine={false}
                  width={40}
                />
                <Tooltip
                  formatter={(value: number) => [value, "Orders"]}
                  contentStyle={{
                    borderRadius: 16,
                    border: "1px solid #0B3B4D",
                    background: "#0B3B4D",
                    color: "#FFFFFF",
                    fontSize: 13,
                  }}
                  labelStyle={{ color: "#FFFFFF" }}
                  itemStyle={{ color: "#FFFFFF" }}
                />
                <Bar dataKey="orders" fill="#F96A47" radius={[8, 8, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Daily breakdown table */}
      <Card className="mt-6 rounded-3xl border-border/70 bg-card shadow-sm">
        <CardHeader>
          <CardTitle className="font-serif text-xl text-aqua-dark">
            Last 10 Days Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="-mx-6 overflow-x-auto px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="text-right">Orders</TableHead>
                  <TableHead className="text-right">Units</TableHead>
                  <TableHead className="text-right">Avg. Order</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentDays.map((r) => {
                  const d = new Date(r.date + "T00:00:00");
                  return (
                    <TableRow key={r.date}>
                      <TableCell className="font-medium">
                        {d.toLocaleDateString("en-IN", {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                        })}
                      </TableCell>
                      <TableCell className="text-right font-bold text-aqua-dark">
                        {formatINR(r.revenue)}
                      </TableCell>
                      <TableCell className="text-right">{r.orders}</TableCell>
                      <TableCell className="text-right">{r.units}</TableCell>
                      <TableCell className="text-right">
                        {r.orders > 0 ? formatINR(Math.round(r.revenue / r.orders)) : "—"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
